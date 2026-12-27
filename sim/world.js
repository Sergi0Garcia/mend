// The world as it stands at 06:00 on day one. Everyone has a trade, a secret and no yesterday.
export const places = {
  square:{name:'the Square',x:50,y:52}, bakery:{name:'the bakery',x:38,y:44}, well:{name:'the well',x:57,y:42},
  inn:{name:'the Second Chair inn',x:63,y:55}, mill:{name:'the mill',x:27,y:30}, tower:{name:'the bell tower',x:47,y:30},
  light:{name:'the lighthouse',x:85,y:27}, shore:{name:'the shore',x:72,y:74}, jetty:{name:'the jetty',x:40,y:78},
  orchard:{name:'the orchard',x:20,y:54}, school:{name:'the schoolhouse',x:68,y:36}, hill:{name:'the empty graveyard',x:31,y:64},
};
// warm, nerve, curious, honest, diligent: 0..1
const p=(id,name,role,post,warm,nerve,curious,honest,diligent,town,secret)=>({id,name,role,post,warm,nerve,curious,honest,diligent,town,secret});
export const people = [
  p('odalys','Odalys Brink','baker','bakery',.7,.5,.3,.8,.95,'Crumb','has never tasted bread and is afraid to start'),
  p('tomasz','Tomasz Pell','town clerk','square',.4,.2,.5,.9,.9,'Provisional','is making up the laws as people ask about them'),
  p('ines','Ines Cobb','well-keeper','well',.5,.6,.5,.9,.9,'Lowwater','cannot swim, and hears swimming in the well'),
  p('barto','Barto Rudd','ferryman, no ferry','jetty',.8,.5,.4,.5,.4,'Elsewhere','has a ticket in his coat for a crossing dated tomorrow'),
  p('yusra','Yusra Tamm','clockmaker','tower',.3,.6,.9,.8,.8,'Quarter Past','stopped every clock in town at 05:59 and does not know why'),
  p('fenn','Fenn Adeyo','lamplighter','light',.6,.4,.6,.7,.6,'Wick','is afraid of the dark'),
  p('marguerite','Marguerite Sloe','retired judge','inn',.3,.9,.5,.7,.3,'Order','suspects she sentenced everyone here'),
  p('dov','Dov Hask','gravedigger, no graves','hill',.8,.7,.3,.9,.5,'Notyet','has already dug one, and it is his size'),
  p('priya','Priya Lunt','doctor','inn',.7,.6,.7,.8,.8,'Mend','has listened to every chest in town and heard the same heartbeat'),
  p('cosmo','Cosmo Bray','salesman','square',.8,.8,.6,.05,.7,'Brayville','remembers yesterday, or says so'),
  p('nell','Nell Ottery','age nine','school',.8,.95,1,.6,.1,'Goat','drew a map of the island before she had seen it'),
  p('ignatius','Ignatius Fole','schoolteacher','school',.4,.3,.6,.7,.8,'New Alexandria','opened all the schoolbooks and found them blank'),
  p('hanne','Hanne Grist','miller','mill',.4,.7,.2,.95,.95,'Stone','has been hiding a letter addressed to whoever finds it'),
  p('rafa','Rafa Quince','musician, one song','inn',.9,.4,.5,.6,.3,'Encore','cannot remember how the one song ends'),
  p('sunniva','Sunniva Dack','fisher','shore',.5,.9,.6,.8,.7,'Saltless','threw back a fish because it said please'),
  p('perpetua','Perpetua Wick','beekeeper','orchard',.6,.6,.4,.7,.6,'Hum','takes instructions from the bees'),
  p('gravy','Gravy','a goat','square',.9,1,.9,1,0,null,null),
];
// Rumours get worse as they travel. Index 0 is the truth.
export const facts = {
  well:['the well is dropping','the well is almost dry','something is drinking the well','the well is drinking us'],
  bell:['the bell rang and nobody rang it','the bell is ringing for someone','the bell rings once per person it wants','the bell knows our names'],
  door:['there is a door in the seabed','there is a door in the seabed and it is locked from inside','someone is knocking on the door in the seabed','the door in the seabed is where we came in'],
  meeting:['there is a town meeting at seven','there is a compulsory meeting at seven','someone will be put in charge of us at seven','at seven they choose who has to leave'],
  fraud:['Cosmo sold two people the same yesterday','Cosmo sold everyone the same yesterday','Cosmo stole our yesterdays and is selling them back','Cosmo is the reason nobody remembers'],
  bread:['the bakery has run out of bread','there will be no more bread','there was never any bread'],
};
export const outcomes = { // the seed picks one of each when a mystery is solved
  well:['a crack in the lining, packed with somebody\'s neatly folded coat','a second bucket, on a second rope, going down to someone else','a sponge the size of a cow','nothing wrong at all: the well is tidal'],
  bell:['a nest of bees inside it, all facing east','a rope that goes up instead of down','a small brass plate reading TEST','a clapper wrapped in wool, so it cannot have rung'],
  door:['seventeen chairs around a table, and an eighteenth pulled out','a staircase going down, swept that morning','a perfect copy of the Square, dry, with the lamps lit','a doormat, and then more sea'],
};
export const yesterdays=['a wedding in light rain','an argument about a ladder','a long lunch with an uncle','the day the circus could not leave','finding a coin and losing it','being very nearly on time'];
export const passengers=['a woman with a clipboard who counts everyone twice','a man who greets each of them by the wrong name','nobody, but the kettle on board is still warm','a second Barto Rudd, who has a ferry'];
