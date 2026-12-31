import {expect,test,vi} from 'vitest'
import {empireClient} from '../src/empire.js'

test('Empire uses the shared session and posts revisions to the selected region',async()=>{
  const request=vi.fn(async()=>({ok:true,json:async()=>({revision:4})}))
  const client=empireClient('nyc',request)
  await client.session()
  await client.read()
  const state={region:'nyc'}
  expect(await client.write('a',3,state)).toEqual({revision:4})
  expect(request.mock.calls.map(([url])=>url)).toEqual(['/api/auth/me','/api/empire/saves/nyc','/api/empire/saves/nyc'])
  const [,opts]=request.mock.calls[2]
  expect(opts.credentials).toBe('same-origin')
  expect(JSON.parse(opts.body)).toEqual({accountId:'a',revision:3,state})
})

test('a stale save is reported without an automatic retry',async()=>{
  const request=vi.fn(async()=>({ok:false,status:409,json:async()=>({message:'Changed'})}))
  await expect(empireClient('livingston',request).write('a',1,{})).rejects.toMatchObject({status:409,message:'Changed'})
  expect(request).toHaveBeenCalledTimes(1)
})
