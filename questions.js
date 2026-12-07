export const categories=['Addition','Subtraction','Multiplication','Division','Percentages','Percentage change','Reverse percentages','Fractions','Decimals','Ratios','Averages','Estimation','Unit conversions','Mixed operations'];
export const numericalReasoningCategories=[
 'Division','Percentages','Percentage change','Reverse percentages',
 'Fractions','Ratios','Averages','Estimation'
];
const n=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[n(0,a.length-1)];
const round=x=>Number(x.toFixed(8));
function averageQuestion(a,b,m,level){
 switch(n(0,2)){
 case 0:{
  const low=Math.min(a,b),high=Math.max(a,b);
  let third=n(2,m-1);
  // Exclude the midpoint and either endpoint of an arithmetic progression.
  while(2*third===low+high||third===2*low-high||third===2*high-low){
   third=third===m?2:third+1;
  }
  const numbers=[low,high,third].sort((x,y)=>x-y);
  return ['Mean of '+numbers.join(', ')+' (to 2 decimal places if needed)',
   Number(((a+b+third)/3).toFixed(2)), 'Add all three numbers, then divide by 3.'];
 }
 case 1:{
  const third=n(2,m), total=a+b+third+n(2,m);
  const mean=Math.ceil(total/4);
  return ['Mean of 4 numbers is '+mean+'. Three are '+[a,b,third].join(', ')+'. What is the fourth?',
   mean*4-a-b-third,'Multiply the mean by 4, then subtract the three known values.'];
 }
 default:{
  const firstCount=n(2,level+3), secondCount=firstCount+n(1,level+2);
  const count=firstCount+secondCount;
  const firstPrice=n(1,level+5)*count, secondPrice=firstPrice+n(1,level+4)*count;
  return [firstCount+' items at £'+firstPrice+' each and '+secondCount+' items at £'+secondPrice+' each. Mean price (£)?',
   (firstCount*firstPrice+secondCount*secondPrice)/count,
   'Add the two group totals, then divide by the total number of items.'];
 }
 }
}

function estimationQuestion(){
 switch(n(0,2)){
 case 0:{
  const x=n(2,20)*10+n(1,4),y=n(2,20)*10+n(1,4);
  return ['Round each factor to nearest 10: '+x+' × '+y,
   Math.round(x/10)*10*Math.round(y/10)*10,'Round both factors before multiplying.'];
 }
 case 1:{
  const percent=pick([12.5,17.5,23,27,34]), base=n(2,9)*100+n(-9,9);
  const answer=Math.round(base*percent/1000)*10;
  return ['Estimate: '+percent+'% of '+base+' is closest to which value?',
   answer,'Round the base to the nearest hundred and use a nearby percentage.',estimateOptions(answer,20,1)];
 }
 default:{
  const base=n(2,9)*100+n(-9,9);
  const change=pick([-37,-28,-17,13,22,33,42]);
  const end=Math.round(base*(1+change/100));
  const answer=Math.round((end-base)/base*20)*5;
  return ['Estimate: From '+base+' to '+end+', which signed percentage change is closest?',
   answer,'Round the original and the difference, then divide the difference by the original and multiply by 100.',estimateOptions(answer,10),'%'];
 }
 }
}

function shuffleOptions(options){
 return options.map(x=>({x,r:Math.random()})).sort((a,b)=>a.r-b.r).map(o=>o.x);
}
function estimateOptions(answer,step,min=-Infinity){
 const offset=n(0,Math.min(3,Math.floor((answer-min)/step)));
 return shuffleOptions(Array.from({length:4},(_,i)=>answer+(i-offset)*step));
}

export function generate(category,level=1){
 const l=Math.max(0,Math.min(3,Number(level)||0)),m=[20,100,500,2000][l],a=n(2,m),b=n(2,m),k=n(2,[9,15,25,50][l]); let q,v,h,options,optionSuffix;
 switch(category){
 case 'Addition':q=a+' + '+b;v=a+b;h='Split the second number into place values.';break;
 case 'Subtraction':q=Math.max(a,b)+' − '+Math.min(a,b);v=Math.abs(a-b);h='Subtract in stages, or count up from the smaller number.';break;
 case 'Multiplication':{let x=pick([k,5,10,25,50,99]);q=a+' × '+x;v=a*x;h=x===25?'Multiply by 100, then divide by 4.':x===99?'Multiply by 100, then subtract '+a+'.':'Split one factor into convenient parts.';break;}
 case 'Division':q=(a*k)+' ÷ '+k;v=a;h='Factor the divisor into smaller factors if possible.';break;
 case 'Percentages':{let p=pick(l===0?[5,10,20,25,50]:[5,12.5,15,17.5,20,25,35,75]);let x=n(2,m)*8;q=p+'% of '+x;v=x*p/100;h='Find 10% or 1%, then combine useful parts. 12.5% = one eighth.';break;}
 case 'Percentage change':{let p=pick([-25,-20,-10,10,20,25,50]);let x=n(2,m)*4;q='From '+x+' to '+round(x*(1+p/100))+': % change? (signed)';v=p;h='Difference ÷ original × 100.';break;}
 case 'Reverse percentages':{let p=pick([10,20,25,50]);let x=n(2,m)*20;q='After '+p+'% discount: '+x*(100-p)/100+'. Original?';v=x;h='Divide the final value by '+(1-p/100)+'.';break;}
 case 'Fractions':{let d=pick([2,4,5,8,10,20,25]),f=n(1,d-1);q=f+'/'+d+' as a percentage';v=100*f/d;h='Convert the denominator to 100, or divide then multiply by 100.';break;}
 case 'Decimals':q=(a/10)+' × '+(k/10);v=a*k/100;h='Multiply integers, then move the decimal point two places.';break;
 case 'Ratios':q=k+':'+(k+1)+' = '+k*a+': ?';v=(k+1)*a;h='Find the scale factor from the first pair.';break;
 case 'Averages':[q,v,h]=averageQuestion(a,b,m,l);break;
 case 'Estimation':[q,v,h,options,optionSuffix]=estimationQuestion();break;
 case 'Unit conversions':{let x=n(1,40)/4;q=x+' hours in minutes';v=x*60;h='One hour = 60 minutes; a quarter hour = 15.';break;}
 default:q='('+a+' × '+k+') ÷ '+k;v=a;h='Cancel common factors before multiplying.';
 }
 const question={category,question:q,answer:round(v),hint:h};
 if(options)question.options=options;
 if(optionSuffix)question.optionSuffix=optionSuffix;
 return question;
}
export function valid(input,answer){const s=String(input).trim().replace(',','.');return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)&&Math.abs(Number(s)-answer)<1e-7}
export function choices(answer){const s=new Set([answer]);let step=Math.max(.01,Math.abs(answer)*.1);while(s.size<4){let x=round(answer+pick([-1,1])*step*n(1,5));s.add(x)}return shuffleOptions([...s])}
