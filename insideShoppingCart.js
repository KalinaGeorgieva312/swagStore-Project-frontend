let userShoppingCart = [];
let modifiedArray = [];

loadShoppingCart();
BalanceInfo();

async function loadShoppingCart(){
	userShoppingCart = await getShoppingCart();

    const cartContainer = document.getElementById("shoppingCartContainer");
    cartContainer.style.fontSize = "130%";
    cartContainer.style.fontFamily = "verdana";
	cartContainer.style.fontWeight = 'bold';
	cartContainer.style.marginTop = '20px';
    cartContainer.style.marginBottom = '20px';

	let modifiedArray = shoppingCartCount();

		modifiedArray.forEach(i => {
				const li = document.createElement("li");
				li.style.color =  'darkblue';
                li.style.marginBottom = '10px';
				li.textContent = "Index: " + i.index + ", Brand: " + i.brand + ", Type: " + i.type + ", Color: " + i.color + ", Price: " + i.priceEuro + "€";
				
				cartContainer.appendChild(li);
				addButtons(li, i);

		})
	
    countItems();
	await displayPrice();
}

function shoppingCartCount() {
	const result = Object.values(
		userShoppingCart.reduce((modified, item) => {
			modified[item.index] ??= { ...item, count: 0 };
			modified[item.index].count++;
			return modified;
		}, {})
	);
	return result;
}

function countItems() {
const lengthElements = userShoppingCart.length;
const summary = document.getElementsByClassName('box');
const overviewHeader = document.getElementById('overview');
const loggedinUser = activeUser();
overviewHeader.textContent = "Zusammenfassung";

const discount = document.getElementById('discount');
discount.textContent = "10% Rabatt";

const mainHeader = document.getElementById('header');
mainHeader.textContent = "Warenkorb für " + loggedinUser;
const count = document.getElementById("count");
count.textContent = lengthElements + " Artikel";
	
	if(lengthElements === 0) {
		count.textContent = "";
	} else {
		for(var i = 0; i < summary.length; i++) {
		summary[i].style.display = 'flex';
		}
		discount.style.display = 'none';
		if(lengthElements > 3) {
			discount.style.display = 'flex';
		}
	}
}

async function totalPrice() {
	const loggedinUser = activeUser();

	const urlCart = '/api/product/price' + loggedinUser;	
	const url = localHost + urlCart;
	const result = await fetch(url)
	const price = await result.json();

	if(!result.ok){
		console.log("Didn't get price")
	} else {
		return price;
	}
}

async function displayPrice() {
	const price = await totalPrice();
	const headerPrice = document.getElementById('sum');
	const fixedPrice = truncate(price, 2);

	headerPrice.textContent = "Gesamtpreis: " + price + "€";
}

function truncate(num, decimals) {
  const scale = 10 ** decimals;
  return Math.trunc(num * scale) / scale;
}

async function payment(btn) {
	const token = localStorage.getItem('token');
	const currentUser = JSON.parse(token);
	const currentUsername = activeUser();
	let updatedBalance = 0;

	const urlCart = '/api/product/payment' + currentUsername;	
	const url = localHost + urlCart;
	const result = await fetch(url)
	updatedBalance = await result.text();

	if(!result.ok){
		console.log("Didn't get updated balance.")
		alert ("Nicht genug Guthaben auf User Konto!");
	} else {
		console.log(updatedBalance);
		currentUser.balance = updatedBalance;
		console.log(currentUser.balance);
		console.log(currentUser);
		localStorage.removeItem('token');
		localStorage.setItem('token', JSON.stringify(currentUser));
		const cartContainer = document.getElementById('shoppingCartContainer');
		cartContainer.style.display = 'none';
		const count = document.getElementById("count");
		count.style.display = 'none';
		const summary = document.getElementsByClassName('box');
		for(var i = 0; i < summary.length; i++) {
		summary[i].style.display = 'none';
		}
		alert ("Kauf erfolgreich!");
		BalanceInfo();
	}
}

function BalanceInfo() {
	const token = localStorage.getItem('token');
    const tokenObject = JSON.parse(token);
    const userBalance = tokenObject.balance;

	const currentBalance = document.getElementById('balance');
	currentBalance.textContent = "Kontostand: " + userBalance + "€";
}

function addButtons(parentElement, item) {
	const addMinusButton = document.createElement("button");
	let counterDisplay = document.createElement("span");
	let counting = item.count;
	counterDisplay.textContent = counting;

	counterDisplay.id = item.index;
	const addPlusButton = document.createElement("button");

	addMinusButton.classList.add("counterElements");
	addMinusButton.innerText = "-";

	addPlusButton.classList.add("counterElements");
	addPlusButton.innerText = "+";

	const removeAll = document.createElement("button");
	removeAll.classList.add("counterElements");
	removeAll.style.height = "30px";
	removeAll.style.verticalAlign = "middle";

	const img = document.createElement('img');
		img.src = "images\\bin.jpg"
		img.style.width = "20px";
		img.style.height = "auto";

		removeAll.appendChild(img);

	parentElement.appendChild(addMinusButton);
	parentElement.appendChild(counterDisplay);
	parentElement.appendChild(addPlusButton);
	parentElement.appendChild(removeAll);

	addMinusButton.addEventListener("click", async() => {
		counting--;
		counterDisplay.textContent = counting;

		if(counting > 0) {
			userShoppingCart.length = 0;
			userShoppingCart = await RemovedItem(item); //send item to be removed to backend
			console.log(counterDisplay.id + " " + JSON.stringify(userShoppingCart));
			countItems();
			await displayPrice();
		

		} else if (counting == 0) {
			userShoppingCart.length = 0;
			userShoppingCart = await RemovedItem(item);
			console.log(counterDisplay.id + " " + JSON.stringify(userShoppingCart));
			parentElement.remove();
			countItems();
			await displayPrice();
		}
	});

	addPlusButton.addEventListener("click", async() => {
		counting++;
		counterDisplay.textContent = counting;

		addToShoppingCart(item); //add item to shopping cart
		userShoppingCart.length = 0;
		userShoppingCart = await sendUserShoppingCart(shoppingCart); 
		console.log(counterDisplay.id + " " + JSON.stringify(userShoppingCart));
		countItems(); //update total item count
		await displayPrice(); //update price display
		
	});

	removeAll.addEventListener("click", async() => {
		counting = 0;
		userShoppingCart.length = 0;
		userShoppingCart = await RemoveByIndex(item);
		console.log(userShoppingCart);
		parentElement.remove();
		countItems();
		await displayPrice();
	});
}

async function RemovedItem(item) {
	const loggedinUser = activeUser();
	
	const request = {
        Name: loggedinUser,
        Item: item
    };

	const response = await fetch (localHost + "/api/product/removeProduct", {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(request)
    });

    if(!response.ok) {
        alert(await response.text());
    } else {
        return response.json();
	}
}

async function RemoveByIndex(item) {
	const loggedinUser = activeUser();

	const request = {
		Name: loggedinUser,
		Item: item
	};

	const response = await fetch (localHost + "/api/product/removeByIndex", {
		method: 'DELETE',
		headers: {
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(request)
	});

	if(!response.ok) {
		alert(await response.text());
	} else {
		return response.json();
	}
}