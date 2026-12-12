import {describe,it,expect} from 'vitest';
import {createStaffRoster} from './staff-roster.js';
import {createWritingFloor} from './writing-floor.js';

function fixture(){
 const people=[{id:'a',role:'screenwriter'},{id:'b',role:'screenwriter'},{id:'c',role:'screenwriter'},{id:'m',role:'manager'}];
 const employed=new Set(['a','b','m']);let places=3;
 const roster=createStaffRoster({people,employed,capacity:()=>places,salary:()=>35,unavailable:id=>id==='b'});
 return {people,employed,roster,setPlaces:n=>{places=n;}};
}
describe('prototype employment and recruitment',()=>{
 it('keeps recovering employees in the roster while excluding them from assignment',()=>{
  const {roster}=fixture();expect(roster.members('screenwriter').map(p=>p.id)).toEqual(['a','b']);expect(roster.canAssign('b','screenwriter')).toBe(false);expect(roster.canAssign('c','screenwriter')).toBe(false);expect(roster.canAssign('a','screenwriter')).toBe(true);
 });
 it('confirms a contract once, consumes capacity and removes the candidate from the market',()=>{
  const {roster}=fixture();expect(roster.hire('c','screenwriter',2)).toBe(true);expect(roster.contract('c')).toMatchObject({years:2,dailyRate:33.25});expect(roster.vacancies('screenwriter')).toBe(0);expect(roster.candidates('screenwriter')).toEqual([]);expect(roster.hire('c','screenwriter',2)).toBe(false);
 });
 it('rechecks full capacity and role, and enables hiring after a capacity upgrade',()=>{
  const f=fixture();f.setPlaces(2);expect(f.roster.hire('c','screenwriter',2)).toBe(false);expect(f.roster.hire('c','manager',1)).toBe(false);f.setPlaces(5);expect(f.roster.hire('c','screenwriter',2)).toBe(true);
 });
 it('quotes terms without hiring, rejects invalid terms and fixes the agreed daily rate',()=>{
  const f=fixture();expect(f.roster.quote('c',1)).toMatchObject({dailyRate:35,discount:0,years:1,days:365,totalWages:12775});expect(f.roster.quote('c',3)).toMatchObject({dailyRate:31.5,discount:.1});expect(f.employed.has('c')).toBe(false);expect(f.roster.quote('c',0)).toBe(null);expect(f.roster.hire('c','screenwriter',0)).toBe(false);expect(f.roster.hire('c','screenwriter')).toBe(false);
  expect(f.roster.hire('c','screenwriter',1)).toBe(true);expect(Object.isFrozen(f.roster.contract('c'))).toBe(true);
 });
 it('handles leap-day contract expiry and preserves an accepted wage when future quotes change',()=>{
  let salary=30;const roster=createStaffRoster({people:[{id:'a',role:'editor'}],employed:new Set(),capacity:()=>1,salary:()=>salary,unavailable:()=>false,today:()=> '1924-02-29'});
  expect(roster.quote('a',1)).toMatchObject({endDate:'1925-02-28',days:365});expect(roster.hire('a','editor',2)).toBe(true);salary=40;expect(roster.quote('a',2).dailyRate).toBe(38);expect(roster.contract('a').dailyRate).toBe(28.5);
 });
 it('unassigns writing without losing the task or employment, then creates new work for an idle hired writer',()=>{
  const f=fixture();const floor=createWritingFloor({people:f.people,availableWriters:()=>f.roster.members('screenwriter').filter(p=>f.roster.canAssign(p.id,'screenwriter')),canAssign:id=>f.roster.canAssign(id,'screenwriter'),openDialog:()=>{},refresh:()=>{},closeDialog:()=>{}});
  const initial=floor.projects()[0].task;floor.slots().find(s=>s.id==='desk-0').set(null);
  expect(floor.projects()[0]).toMatchObject({task:initial,personId:null,paused:true});expect(f.employed.has('a')).toBe(true);
  floor.handle('desk-start','a:writing');expect(floor.projects().filter(p=>p.task).length).toBe(2);expect(floor.projects().find(p=>p.personId==='a').task.name).toBe('The Glass Orchard');
  floor.handle('desk-start','b:writing');expect(floor.projects().filter(p=>p.task).length).toBe(2);
 });
});
