// h = card height on Home; artStyle positions the illustration inside the card (clipped by the card edge).
export const CATEGORIES = [
  { id: 'coffee', theme: 'coffee', title: 'Coffee', tagline: 'Makes Us Stay\na Little Longer.', h: 96, art: require('../../assets/cup.png'), artStyle: { width: 105, height: 105, left: 97, top: 12, transform: [{ rotate: '-15deg' }] }, railArt: { width: 51, height: 51 } },
  { id: 'chai', theme: 'chai', title: 'Chai', tagline: 'One More Chai\nOne More Story', h: 96, art: require('../../assets/chai.png'), artStyle: { width: 67, height: 82, right: 0, bottom: -3 }, railIcon: require('../../assets/chai_rail.png'), railArt: { width: 23, height: 37 } },
  { id: 'smoothie', theme: 'smoothie', title: 'Smoothies', titleTop: 0, tagline: 'One More Chai\nOne More Story', h: 96, art: require('../../assets/smoothie.png'), artStyle: { width: 42.6, height: 101, left: 131.4, top: 5.3 }, railArt: { width: 24, height: 38 } },
  { id: 'cake', theme: 'cake', title: 'Cake', tagline: 'Save Room\nfor Cake.', h: 96, art: require('../../assets/cake.png'), artStyle: { width: 70, height: 73, left: 112, top: 27 }, railArt: { width: 29, height: 30 } },
];
