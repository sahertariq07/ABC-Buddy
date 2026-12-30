window.NUMBERS = (() => {
  const EN1="zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
  const EN10=["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
  const en = n => n<20 ? EN1[n] : n<100 ? EN10[n/10|0]+(n%10?"-"+EN1[n%10]:"")
    : n<1000 ? EN1[n/100|0]+" hundred"+(n%100?" and "+en(n%100):"")
    : en(n/1000|0)+" thousand"+(n%1000?(n%1000<100?" and ":" ")+en(n%1000):"");
  const NB1="null en to tre fire fem seks sju åtte ni ti elleve tolv tretten fjorten femten seksten sytten atten nitten".split(" ");
  const NB10=["","","tjue","tretti","førti","femti","seksti","sytti","åtti","nitti"];
  const nb = n => {
    if(n<20) return NB1[n];
    if(n<100) return NB10[n/10|0]+(n%10?NB1[n%10]:"");
    if(n<1000){const h=n/100|0,r=n%100;return (h===1?"hundre":NB1[h]+" hundre")+(r?" og "+nb(r):"")}
    const t=n/1000|0,r=n%1000;return (t===1?"tusen":nb(t)+" tusen")+(r?(r<100?" og ":" ")+nb(r):"");
  };
  const UR=("صفر ایک دو تین چار پانچ چھ سات آٹھ نو دس گیارہ بارہ تیرہ چودہ پندرہ سولہ سترہ اٹھارہ انیس بیس اکیس بائیس تئیس چوبیس پچیس چھبیس ستائیس اٹھائیس انتیس "+
  "تیس اکتیس بتیس تینتیس چونتیس پینتیس چھتیس سینتیس اڑتیس انتالیس چالیس اکتالیس بیالیس تینتالیس چوالیس پینتالیس چھیالیس سینتالیس اڑتالیس انچاس "+
  "پچاس اکیاون باون ترپن چون پچپن چھپن ستاون اٹھاون انسٹھ ساٹھ اکسٹھ باسٹھ تریسٹھ چونسٹھ پینسٹھ چھیاسٹھ سڑسٹھ اڑسٹھ انہتر "+
  "ستر اکہتر بہتر تہتر چوہتر پچھتر چھہتر ستتر اٹھہتر اناسی اسی اکیاسی بیاسی تراسی چوراسی پچاسی چھیاسی ستاسی اٹھاسی نواسی "+
  "نوے اکیانوے بانوے ترانوے چورانوے پچانوے چھیانوے ستانوے اٹھانوے ننانوے سو").split(" ");
  const ur = n => {
    if(n<=100) return UR[n];
    if(n<1000){const h=n/100|0,r=n%100;return (h===1?"ایک سو":UR[h]+" سو")+(r?" "+UR[r]:"")}
    const t=n/1000|0,r=n%1000;return UR[t]+" ہزار"+(r?" "+ur(r):"");
  };
  return {en,nb,ur};
})();
