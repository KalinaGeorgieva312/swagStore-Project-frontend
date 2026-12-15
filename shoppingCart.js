
const localHost = "http://localhost:5118";

let shoppingCart = [];
let currentShoppingCart = [];

function addToShoppingCart(product) {

    shoppingCart.push(product);
    
}


async function displayCart(btn) {
    console.log("Shopping Cart has been clicked!");
    await sendUserShoppingCart(shoppingCart);
  

    window.location.href = 'shoppingCart.html';
}

function activeUser() {
    const token = localStorage.getItem('token');
    const tokenObject = JSON.parse(token);
    const currentUsername = tokenObject.userName;
    return currentUsername;
}

async function sendUserShoppingCart(cart) {
   const loggedinUser = activeUser();

    const request = {
        Name: loggedinUser,
        Items: cart
    };

    console.log(JSON.stringify(request));

    const response = await fetch ( localHost + '/api/product/shoppingCart', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(request)
    });

    if(!response.ok) {
        console.log("Error! Response failed!")
    } else {
        console.log("ShoppingCart sent successfully!");
        cart.length = 0;
        return response.json();
    }
}

async function getShoppingCart() {
    const loggedinUser = activeUser();

    const urlCart = '/api/product/' + loggedinUser;
    const url = localHost + urlCart
    const result = await fetch(url)
    currentShoppingCart = await result.json();
    
    if(!result.ok){
        console.log("Empty dictionary!")
    } else {
        console.log(currentShoppingCart);
    return currentShoppingCart;
    }
}
