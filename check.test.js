const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const scan = require('./check')
function fixture(t) {
  const root = fs.mkdtempSync(path.join(require('node:os').tmpdir(),'fx-'))
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  for (const [dir,file] of [['[qb]/[jobs]/police','fxmanifest.lua'],['chat','__resource.lua']]) {
    fs.mkdirSync(path.join(root,dir),{recursive:true})
    fs.writeFileSync(path.join(root,dir,file),'')
  }
  return root
}
test('groups, quotes and comments',t=>assert.deepEqual(scan(fixture(t),'# ensure fake\r\nensure "[qb]"\r\nstart chat # legacy'),[]))
test('reports overlap',t=>assert.deepEqual(scan(fixture(t),'ensure [jobs]\nensure police'),['Line 2: repeated police (first on line 1)']))
test('missing resource',t=>assert.deepEqual(scan(fixture(t),'ensure absent'),['Line 1: missing or empty absent']))
test('duplicate folders',t=>{
  const root = fixture(t)
  fs.mkdirSync(path.join(root,'police'))
  fs.writeFileSync(path.join(root,'police','fxmanifest.lua'),'')
  assert.match(scan(root,'')[0],/Duplicate resource police/)
})
