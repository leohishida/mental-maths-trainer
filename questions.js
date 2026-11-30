export const categories=['Addition','Subtraction','Multiplication','Division','Percentages','Percentage change','Reverse percentages','Fractions','Decimals','Ratios','Averages','Estimation','Unit conversions','Mixed operations'];
const n=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[n(0,a.length-1)];
const round=x=>Number(x.toFixed(8));
export function generate(category,level=1){
 const l=Math.max(0,Math.min(3,Number(level)||0)),m=[20,100,500,2000][l],a=n(2,m),b=n(2,m),k=n(2,[9,15,25,50][l]); let q,v,h;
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
 case 'Averages':{let d=n(1,Math.min(a-1,15));q='Mean of '+[a-d,a,a+d].join(', ');v=a;h='Use a central value and balance deviations.';break;}
 case 'Estimation':{let x=n(2,20)*10+n(1,4),y=n(2,20)*10+n(1,4);q='Round each factor to nearest 10: '+x+' × '+y;v=Math.round(x/10)*10*Math.round(y/10)*10;h='Round both factors before multiplying.';break;}
 case 'Unit conversions':{let x=n(1,40)/4;q=x+' hours in minutes';v=x*60;h='One hour = 60 minutes; a quarter hour = 15.';break;}
 default:q='('+a+' × '+k+') ÷ '+k;v=a;h='Cancel common factors before multiplying.';
 }
 return {category,question:q,answer:round(v),hint:h};
}
export function valid(input,answer){const s=String(input).trim().replace(',','.');return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)&&Math.abs(Number(s)-answer)<1e-7}
export function choices(answer){const s=new Set([answer]);let step=Math.max(.01,Math.abs(answer)*.1);while(s.size<4){let x=round(answer+pick([-1,1])*step*n(1,5));s.add(x)}return [...s].map(x=>({x,r:Math.random()})).sort((a,b)=>a.r-b.r).map(o=>o.x)}
