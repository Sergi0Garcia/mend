// Photographs shared by the map and the page. The island is a 3D render and the portraits are AI-generated; nobody in them exists.
export const portrait=(id,cls='')=>`<img class="face ${cls}" src="img/${id}.webp" alt="" width="576" height="704" loading="lazy">`;
export const token=id=>`<img src="img/t-${id}.webp" alt="" width="96" height="96">`;
// Where each place sits in the map renders, in percent.
export const spots={"square":[46.6,47.4],"bakery":[33.8,38.8],"well":[54.3,37.0],"inn":[61.4,50.9],"mill":[24.1,27.8],"tower":[44.0,26.9],"light":[81.6,23.8],"shore":[72.3,71.7],"jetty":[33.2,82.8],"orchard":[12.8,51.4],"school":[65.4,32.6],"hill":[23.3,59.9]};
