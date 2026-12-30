/* Word lists. One line per word: english|norsk|urdu|picture */
window.DATA = (() => {
  const CATS = [
    ["k-family","Family","Familie","خاندان","👪"],["k-animals","Animals","Dyr","جانور","🐶"],
    ["k-fruits","Fruits","Frukt","پھل","🍎"],["k-veg","Vegetables","Grønnsaker","سبزیاں","🥕"],
    ["k-food","Food","Mat","کھانا","🍞"],["k-vehicles","Vehicles","Kjøretøy","سواریاں","🚗"],
    ["k-nature","Nature","Natur","قدرت","🌳"],["k-body","My body","Kroppen","جسم","✋"],
    ["k-things","Things","Ting","چیزیں","🧸"]];
  const WL = {
    "k-family":"mum|mamma|امی|👩;dad|pappa|ابو|👨;baby|baby|بچہ|👶;grandma (dad's mum)|farmor|دادی|👵;grandma (mum's mum)|mormor|نانی|👵;grandpa (dad's dad)|farfar|دادا|👴;grandpa (mum's dad)|morfar|نانا|👴;brother|bror|بھائی|👦;sister|søster|بہن|👧",
    "k-animals":"cat|katt|بلی|🐱;dog|hund|کتا|🐶;cow|ku|گائے|🐮;horse|hest|گھوڑا|🐴;sheep|sau|بھیڑ|🐑;hen|høne|مرغی|🐔;duck|and|بطخ|🦆;fish|fisk|مچھلی|🐟;bird|fugl|پرندہ|🐦;rabbit|kanin|خرگوش|🐰;lion|løve|شیر|🦁;elephant|elefant|ہاتھی|🐘;bear|bjørn|ریچھ|🐻;monkey|ape|بندر|🐒;frog|frosk|مینڈک|🐸;bee|bie|شہد کی مکھی|🐝",
    "k-fruits":"apple|eple|سیب|🍎;banana|banan|کیلا|🍌;orange|appelsin|مالٹا|🍊;grapes|druer|انگور|🍇;strawberry|jordbær|اسٹرابیری|🍓;pear|pære|ناشپاتی|🍐;mango|mango|آم|🥭;cherry|kirsebær|چیری|🍒;watermelon|vannmelon|تربوز|🍉",
    "k-veg":"carrot|gulrot|گاجر|🥕;potato|potet|آلو|🥔;tomato|tomat|ٹماٹر|🍅;onion|løk|پیاز|🧅;cucumber|agurk|کھیرا|🥒;corn|mais|مکئی|🌽;broccoli|brokkoli|بروکولی|🥦;pepper|paprika|شملہ مرچ|🫑",
    "k-food":"bread|brød|ڈبل روٹی|🍞;milk|melk|دودھ|🥛;egg|egg|انڈا|🥚;cheese|ost|پنیر|🧀;rice|ris|چاول|🍚;cake|kake|کیک|🎂;water|vann|پانی|💧",
    "k-vehicles":"car|bil|گاڑی|🚗;bus|buss|بس|🚌;train|tog|ریل گاڑی|🚂;plane|fly|ہوائی جہاز|✈️;boat|båt|کشتی|⛵;bike|sykkel|سائیکل|🚲;tractor|traktor|ٹریکٹر|🚜",
    "k-nature":"sun|sol|سورج|☀️;moon|måne|چاند|🌙;star|stjerne|ستارہ|⭐;tree|tre|درخت|🌳;flower|blomst|پھول|🌸;rain|regn|بارش|🌧️;snow|snø|برف|❄️",
    "k-body":"hand|hånd|ہاتھ|✋;eye|øye|آنکھ|👁️;ear|øre|کان|👂;nose|nese|ناک|👃;mouth|munn|منہ|👄;foot|fot|پاؤں|🦶",
    "k-things":"ball|ball|گیند|⚽;book|bok|کتاب|📖;bed|seng|بستر|🛏️;shoe|sko|جوتا|👟;hat|lue|ٹوپی|🧢;house|hus|گھر|🏠;chair|stol|کرسی|🪑;cup|kopp|کپ|☕"};
  const WORDS = [];
  Object.keys(WL).forEach(c => WL[c].split(";").forEach(x => {
    const [en,nb,ur,e] = x.split("|"); WORDS.push({c,en,nb,ur,e});
  }));
  /* letter words: letter|word|translation|picture */
  const L = s => s.split(";").map(x => x.split("|"));
  const LETTERS = {
    en: L("A|apple|سیب|🍎;B|ball|گیند|⚽;C|cat|بلی|🐱;D|dog|کتا|🐶;E|elephant|ہاتھی|🐘;F|fish|مچھلی|🐟;G|grapes|انگور|🍇;H|house|گھر|🏠;I|ice cream|آئس کریم|🍦;J|juice|جوس|🧃;K|key|چابی|🔑;L|lion|شیر|🦁;M|moon|چاند|🌙;N|nose|ناک|👃;O|orange|مالٹا|🍊;P|parrot|طوطا|🦜;Q|queen|ملکہ|👸;R|rabbit|خرگوش|🐰;S|sun|سورج|☀️;T|tree|درخت|🌳;U|umbrella|چھتری|☂️;V|violin|وائلن|🎻;W|whale|وہیل|🐳;X|x-ray|ایکس رے|🩻;Y|yoghurt|دہی|🥣;Z|zebra|زیبرا|🦓"),
    nb: L("A|ape|monkey|🐒;B|bil|car|🚗;C|cowboy|cowboy|🤠;D|dinosaur|dinosaur|🦕;E|elefant|elephant|🐘;F|fisk|fish|🐟;G|gulrot|carrot|🥕;H|hus|house|🏠;I|is|ice cream|🍦;J|jordbær|strawberry|🍓;K|katt|cat|🐱;L|løve|lion|🦁;M|måne|moon|🌙;N|nese|nose|👃;O|ost|cheese|🧀;P|pære|pear|🍐;Q|quiz|quiz|❓;R|rev|fox|🦊;S|sol|sun|☀️;T|tog|train|🚂;U|ugle|owl|🦉;V|vann|water|💧;W|wok|wok|🥘;X|xylofon|xylophone|🎵;Y|yoghurt|yoghurt|🥣;Z|zoo|zoo|🦒;Æ|ærfugl|eider duck|🦆;Ø|øre|ear|👂;Å|åtte|eight|8️⃣")
  };
  return {CATS, WORDS, LETTERS};
})();
