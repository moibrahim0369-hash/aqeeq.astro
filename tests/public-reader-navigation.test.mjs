import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const content=fs.readFileSync(new URL('../assets/js/featured-content.js',import.meta.url),'utf8');
const articleEnd=fs.readFileSync(new URL('../assets/js/article-end.js',import.meta.url),'utf8');
const signLive=fs.readFileSync(new URL('../assets/js/sign-live-texts.js',import.meta.url),'utf8');

test('standalone article links open canonical pages, while the app retains its original hash routes',()=>{
 const source=content.slice(content.indexOf('  function isArticlePage()'),content.indexOf('  function url(slug)'));
 for(const direct of [true,false]){
  const calls=[];
  const ctx=vm.createContext({window:{},document:{documentElement:{getAttribute:()=>direct?'sample':''}},fetch:(url,opts)=>{calls.push([url,opts.cache]);return Promise.resolve({ok:true,json:()=>Promise.resolve({articles:[]})});}});
  vm.runInContext(source,ctx);
  assert.equal(ctx.articleHref('sample'),direct?'/articles/sample/':'#featured-content/sample');
  assert.equal(ctx.libraryHref(),direct?'/library/':'#featured-content');
  assert.equal(ctx.toolHref('#chart'),direct?'/natal-chart/':'#chart');
  assert.equal(ctx.toolHref('#matrix'),direct?'/destiny-matrix/':'#matrix');
  assert.equal(ctx.toolHref('#lifepath'),direct?'/life-path/':'#lifepath');
  if(direct){const a=ctx.window.AQ_FC(),b=ctx.window.AQ_FC();assert.equal(a,b);assert.deepEqual(calls,[['/assets/data/featured-content.json','no-cache']]);}
 }
 const section=articleEnd.slice(articleEnd.indexOf('  function isArticlePage()'),articleEnd.indexOf('  function build(a, all)'));
 const ctx=vm.createContext({document:{documentElement:{getAttribute:()=> 'sample'}}});
 vm.runInContext(section,ctx);assert.equal(ctx.toolHref('#year2027'),'/vedic-year-2027/');assert.equal(ctx.toolHref('#compat'),'/synastry/');
});
test('public standalone forecasts use embedded text without broken protected-data calls',()=>{
 function run(lock){
  const calls=[];const ctx=vm.createContext({window:null,location:{pathname:'/signs/libra/today/'},fetch:(u)=>{calls.push(u);return Promise.resolve({ok:false})},document:{getElementById:()=>null},setTimeout:()=>0,console});ctx.window=ctx;if(lock)ctx.AqLockFile=()=>{};
  vm.runInContext(signLive,ctx);assert.equal(ctx.AqLive.HEAD.length,12);return calls;
 }
 assert.deepEqual(run(false),[]);const allowed=run(true);assert.ok(allowed.length>0);assert.ok(allowed.every(u=>u.startsWith('/assets/data/sky-live/')));
});
