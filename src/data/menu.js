// Items per category id. Categories with no items show a friendly empty state.
export const MENU = {
  coffee: [
    { id: 'latte', name: 'Latte', desc: 'Smooth, creamy coffee. Hot or iced.', price: 180, from: true, rating: 4.6, reviews: '9k+', image: require('../../assets/menu/latte.jpg') },
    { id: 'cappuccino', name: 'Cappuccino', desc: 'Rich espresso with a thick layer of milk..', price: 190, from: true, rating: 4.6, reviews: '9k+', image: require('../../assets/menu/cappuccino.jpg') },
    { id: 'americano', name: 'Americano', desc: 'Bold black coffee with a clean finish.', price: 140, from: false, rating: 4.6, reviews: '9k+', image: require('../../assets/menu/americano.jpg') },
    { id: 'mocha', name: 'Mocha', desc: 'Espresso and steamed milk with chocolate.', price: 200, from: true, rating: 4.6, reviews: '9k+', image: require('../../assets/menu/mocha.jpg') },
    { id: 'coldbrew', name: 'Cold Brew', desc: 'Slow-steeped black coffee, served over ice.', price: 210, from: true, rating: 4.6, reviews: '9k+', image: require('../../assets/menu/coldbrew.jpg') },
    // No photos supplied yet for these three: they use the coffee illustration tile until real photos are added.
    { id: 'flat-white', name: 'Flat White', desc: 'Double espresso with silky microfoam milk.', price: 170, from: true, rating: 4.7, reviews: '4k+', theme: 'coffee', art: require('../../assets/cup.png') },
    { id: 'espresso', name: 'Espresso', desc: 'A short, intense shot with a golden crema.', price: 110, from: false, rating: 4.5, reviews: '5k+', theme: 'coffee', art: require('../../assets/cup.png') },
    { id: 'caramel-macchiato', name: 'Caramel Latte', desc: 'Espresso, steamed milk and a caramel drizzle.', price: 220, from: true, rating: 4.8, reviews: '3k+', theme: 'coffee', art: require('../../assets/cup.png') },
  ],
  // No photos supplied for these yet: cards fall back to the category illustration on the category color.
  chai: [
    { id: 'masala-chai', name: 'Masala Chai', desc: 'Strong tea simmered with whole spices and milk.', price: 80, from: false, rating: 4.7, reviews: '6k+', theme: 'chai', image: require('../../assets/menu/masala-chai.jpg') },
    { id: 'ginger-chai', name: 'Ginger Chai', desc: 'Fresh ginger, a little sweet, a lot of warmth.', price: 90, from: false, rating: 4.6, reviews: '4k+', theme: 'chai', image: require('../../assets/menu/ginger-chai.jpg') },
    { id: 'cutting-chai', name: 'Cutting Chai', desc: 'The Mumbai half-glass. Quick, strong, perfect.', price: 50, from: false, rating: 4.5, reviews: '3k+', theme: 'chai', image: require('../../assets/menu/cutting-chai.jpg') },
    { id: 'kesar-chai', name: 'Kesar Chai', desc: 'Saffron and cardamom in creamy milk tea.', price: 120, from: true, rating: 4.8, reviews: '2k+', theme: 'chai', image: require('../../assets/menu/kesar-chai.jpg') },
  ],
  cake: [
    { id: 'choco-truffle', name: 'Choco Truffle', desc: 'Dark chocolate layers with silky ganache.', price: 180, from: true, rating: 4.8, reviews: '5k+', theme: 'cake', art: require('../../assets/cake.png') },
    { id: 'red-velvet', name: 'Red Velvet', desc: 'Soft cocoa sponge with cream cheese frosting.', price: 210, from: true, rating: 4.7, reviews: '4k+', theme: 'cake', art: require('../../assets/cake.png') },
    { id: 'blueberry-cheesecake', name: 'Blueberry Cheesecake', desc: 'Baked cheesecake with a tangy berry topping.', price: 240, from: false, rating: 4.6, reviews: '2k+', theme: 'cake', art: require('../../assets/cake.png') },
    { id: 'choco-muffin', name: 'Choco Chip Muffin', desc: 'Warm, fluffy, studded with chocolate chips.', price: 120, from: false, rating: 4.5, reviews: '3k+', theme: 'cake', art: require('../../assets/cake.png') },
  ],
  smoothie: [
    { id: 'mango-smoothie', name: 'Mango Smoothie', desc: 'Ripe mango blended with chilled yogurt.', price: 170, from: false, rating: 4.7, reviews: '3k+', theme: 'smoothie', art: require('../../assets/smoothie.png') },
    { id: 'strawberry-banana', name: 'Strawberry Banana', desc: 'Sweet berries and banana, thick and cold.', price: 180, from: false, rating: 4.6, reviews: '2k+', theme: 'smoothie', art: require('../../assets/smoothie.png') },
    { id: 'green-detox', name: 'Green Detox', desc: 'Spinach, apple, cucumber and a squeeze of lime.', price: 190, from: false, rating: 4.4, reviews: '1k+', theme: 'smoothie', art: require('../../assets/smoothie.png') },
    { id: 'berry-blast', name: 'Berry Blast', desc: 'Mixed berries with a splash of honey.', price: 200, from: true, rating: 4.6, reviews: '2k+', theme: 'smoothie', art: require('../../assets/smoothie.png') },
  ],
};
