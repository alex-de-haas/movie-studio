// Employment and agreed contract terms are independent from project assignments.
export function createStaffRoster({people, employed, capacity, salary, unavailable, contracts=new Map(), today=()=> '1924-09-12'}) {
 const members=role=>people.filter(p=>employed.has(p.id)&&p.role===role);
 const vacancies=role=>Math.max(0,capacity(role)-members(role).length);
 const candidates=role=>people.filter(p=>!employed.has(p.id)&&p.role===role);
 function quote(id,years){
  const p=people.find(p=>p.id===id),discount={1:0,2:.05,3:.1}[years];
  if(!p||![1,2,3].includes(years))return null;
  const startDate=today(),start=new Date(`${startDate}T00:00:00Z`),end=new Date(start);
  end.setUTCFullYear(end.getUTCFullYear()+years);
  if(end.getUTCMonth()!==start.getUTCMonth())end.setUTCDate(0);
  const days=Math.round((end-start)/86400000),dailyRate=Math.round(salary(p)*(1-discount)*100)/100;
  return {years,startDate,endDate:end.toISOString().slice(0,10),days,discount,dailyRate,totalWages:Math.round(dailyRate*days*100)/100};
 }
 function hire(id,role,years){
  const p=people.find(p=>p.id===id),terms=quote(id,years);
  if(!p||p.role!==role||employed.has(id)||!vacancies(role)||!terms)return false;
  contracts.set(id,Object.freeze(terms));employed.add(id);return true;
 }
 return {members,vacancies,candidates,quote,hire,contract:id=>contracts.get(id),canAssign:(id,role)=>members(role).some(p=>p.id===id)&&!unavailable(id)};
}
