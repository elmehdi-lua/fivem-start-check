#!/usr/bin/env node
// Static checks only. Never evaluate Lua or server commands.
const fs = require('node:fs')
const path = require('node:path')

function scan(root, config) {
  const resources = new Map(), groups = new Map(), issues = []
  function walk(dir, parents) {
    for (const entry of fs.readdirSync(dir, {withFileTypes:true})) {
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue
      const name = entry.name, folder = path.join(dir,name)
      if (/^\[.+\]$/.test(name)) {
        if (!groups.has(name)) groups.set(name, new Set())
        walk(folder, [...parents,name])
        continue
      }
      if (!['fxmanifest.lua','__resource.lua'].some(file => fs.existsSync(path.join(folder,file)))) continue
      if (resources.has(name)) issues.push('Duplicate resource '+name+' in '+resources.get(name)+' and '+path.relative(root,folder))
      resources.set(name,path.relative(root,folder))
      for (const group of parents) groups.get(group).add(name)
    }
  }
  walk(root,[])
  const seen = new Map()
  config.split(/\r?\n/).forEach((line,i)=>{
    const match = line.match(/^\s*(?:ensure|start)\s+(?:"([^"]+)"|([^\s#]+))/i)
    if (!match) return
    const target = match[1] || match[2]
    const names = groups.get(target) || (resources.has(target) ? [target] : [])
    if (!Array.from(names).length) issues.push('Line '+(i+1)+': missing or empty '+target)
    for (const name of names) {
      if (seen.has(name)) issues.push('Line '+(i+1)+': repeated '+name+' (first on line '+seen.get(name)+')')
      else seen.set(name,i+1)
    }
  })
  return issues
}
module.exports = scan
if (require.main === module) {
  const [root,cfg] = process.argv.slice(2)
  try {
    if (!root || !cfg) throw Error('Usage: node check.js <resources> <server.cfg>')
    const results = scan(root,fs.readFileSync(cfg,'utf8'))
    console.log(results.join('\n') || 'No startup conflicts detected in the supplied file.')
    process.exitCode = results.length ? 1 : 0
  } catch (error) {
    console.error(error.message)
    process.exitCode = 2
  }
}
