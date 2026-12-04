const urlLocalHost = "http://localhost:5118";
let products = [];
let users = [];

hidden();
displayText();
var divs = ["contentContainer", "addition", "switch", "newUser"];
var visibleDivId = null;
loadAllProducts();
loadAllUsers();

var strings = ["brand", "type", "color", "newBrand", "newType", "newColor"];
strings.forEach(s => {
    stringInputs(document.getElementById(s));
});

var numbers = ["index", "priceEuro", "newPrice", "balance", "newBalance"];
numbers.forEach(n => {
    numberInputs(document.getElementById(n));
});

var specialChars = ["userName", "newName"];
specialChars.forEach(ch => {
    noSpecialChar(document.getElementById(ch));
});

function displayText() {
const bigHeader = document.getElementById('adminHeader');
bigHeader.textContent = "Willkommen zum Admin Menu";
}

function numberInputs(domElement) {
    domElement.addEventListener('input', function(e) {
        this.value = this.value.replace(/[^0-9.]/g, '');
    });
}

function stringInputs(domElement) {
    domElement.addEventListener('input', function(e) {
        this.value = this.value.replace(/[^a-zA-Z]/g, '');
    });
}

function noSpecialChar(domElement) {
    domElement.addEventListener('input', function(e) {
        this.value = this.value.replace(/[^a-zA-Z0-9]/g, '')
    });
}

async function submitChangedProduct(btn){
    const idValue = document.getElementById('index').value;
    const brandValue = document.getElementById('brand').value;
    const priceValue = document.getElementById('priceEuro').value;
    const typeValue = document.getElementById('type').value;
    const colorValue = document.getElementById('color').value;

    const changedProduct = {index: idValue, brand: brandValue, priceEuro: priceValue, type: typeValue, color: colorValue};
    console.log(JSON.stringify(changedProduct));

    const response = await fetch (urlLocalHost + "/api/admin/changeProduct", {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(changedProduct)
    });

    if(!response.ok) {
        alert("Ungültige Anfrage, bitte versuchen Sie es nochmal.");
    } else {
        alert("Änderung erfolgreich! Der Produkt mit ID " + idValue + " war geändert.");
        document.getElementById('product-container').replaceChildren();
        loadAllProducts();

        document.getElementById('index').value = '';
        document.getElementById('brand').value = '';
        document.getElementById('priceEuro').value = '';
        document.getElementById('type').value = '';
        document.getElementById('color').value = '';
    }
}

async function loadAllProducts() {
    const url = urlLocalHost + "/api/product/GetAll"
	
	const result = await fetch(url)
	
	products = await result.json();

    await loadAllBrands();
    await displayBrands();
    await drawProducts();
}

async function loadAllBrands() {
    const urlBrands = urlLocalHost + "/api/product/GetByBrand"
	
	const resultBrand = await fetch(urlBrands)
	
	const allBrands = await resultBrand.json();
    return allBrands;
}

async function displayBrands() {
	const brandArray = await loadAllBrands();

	const updateMap = new Map(brandArray.map(u => [u.id, u.brand]));

	const result = products.map(item => ({
  	...item,
  	brand: updateMap.get(item.brand) ?? item.brand
	}));
	return result;
}

async function drawProducts() {
    const div = document.getElementById("product-container");

    let allProducts = [];
    allProducts = await displayBrands();
    Array.from(allProducts).forEach(p => {
        const li = document.createElement("li");
                li.id = p.index;
				li.class = p.index;
				li.textContent = "Index: " + p.index + ", Brand: " + p.brand + ", Price: " + p.priceEuro + "€, Type: " + p.type + ", Color: " + p.color;
                div.appendChild(li);
                addButtons(li, p);
    });
}

function hidden() {
    const content = document.getElementsByClassName('content');
    for(let i = 0; i < content.length; i++){
        content[i].style.display = 'none';
    }

    const newProduct = document.getElementsByClassName('newProd');
    for(let i = 0; i < newProduct.length; i++){
        newProduct[i].style.display = 'none';
    }

    const changeUser = document.getElementsByClassName('switchUser');
    for(let i = 0; i < changeUser.length; i++){
        changeUser[i].style.display = 'none';
    }
}

async function sendNewProduct(btn){
    const newBrand = document.getElementById('newBrand').value;
    const newPrice = document.getElementById('newPrice').value;
    const newType = document.getElementById('newType').value;
    const newColor = document.getElementById('newColor').value;

    const newProduct = {Brand: newBrand, PriceEuro: newPrice, Type: newType, Color: newColor};

    const response = await fetch (urlLocalHost + "/api/admin/addNewProduct", {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(newProduct)
    });

    if(!response.ok) {
        alert("Ungültige Anfrage, bitte versuchen Sie es nochmal.");
    } else {
        alert("Der Produkt mit Brand: " + newBrand + ", Preis: " + newPrice + "€, Typ: " + newType + ", Color: " + newColor + " war zum Produktliste hinzugefügt.");
        
        document.getElementById('newBrand').value = '';
        document.getElementById('newPrice').value = '';
        document.getElementById('newType').value = '';
        document.getElementById('newColor').value = '';
    }
}

function newProduct(btn){
    const content = document.getElementsByClassName('content');
    for(let i = 0; i < content.length; i++){
        content[i].style.display = 'none';
    }

    const newProduct = document.getElementsByClassName('newProd');
    for(let i = 0; i < newProduct.length; i++){
        newProduct[i].style.display = 'block';
    }
}

async function submitChangedUser(btn) {
    const idValue = document.getElementById('id').value;
    const usernameValue = document.getElementById('userName').value;
    const balanceValue = document.getElementById('balance').value;
    const pwValue = document.getElementById('pw').value;
    const adminValue = document.getElementById('dropdownMenu').value;

    const changedUser = {id: idValue, userName: usernameValue, balance: balanceValue, Password: pwValue, isAdmin: adminValue};

    const response = await fetch (urlLocalHost + "/api/admin/changeUser", {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(changedUser)
    });

    if(!response.ok) {
        alert("Ungültige Anfrage, bitte versuchen Sie es nochmal.");
    } else {
        document.getElementById('allUsers').replaceChildren();
        loadAllUsers();
        alert("Änderung erfolgreich! Der User mit Username " + usernameValue + " war verändert.");
    
        document.getElementById('id').value = '';
        document.getElementById('userName').value = '';
        document.getElementById('balance').value = '';
        document.getElementById('pw').value = '';
    }
}

async function loadAllUsers(){
    const url = urlLocalHost + "/api/user/GetUsers"
	
	const result = await fetch(url)
	
	users = await result.json();

    drawUsers();
}

function drawUsers(){
    const ul = document.getElementById('allUsers');

    users.forEach(u => {
        const li = document.createElement("li");
        li.dataset.balance = u.balance;
        li.id = u.userName;
        li.class = u.userName;
        li.textContent = "Username: " + u.userName + ", Admin: " + u.isAdmin + ", Kontostand: " + u.balance + "€";

        ul.appendChild(li);
        addButtons(li, u);
    });
}

function addButtons(parentElement, obj){

	const addButton = document.createElement("button");
	const imgs = document.createElement('img');
		imgs.src = "images//buttons.jpg";
		imgs.style.width = "20px";
		imgs.style.height = "auto";
		addButton.appendChild(imgs);

		addButton.style.width = "50px";
		addButton.style.padding = "6px 12px";
  		addButton.style.marginLeft = "8px";      
	
        addButton.style.cursor = "pointer";
        addButton.style.backgroundColor = "mintcream";
        addButton.style.marginTop = "10px";
        addButton.style.marginBottom = "10px";

	addButton.addEventListener("click", () => {
        //key is the property name of the object, e.g priceEuro; value is the value assigned to the property, e.g 20€
        for(const [key, value] of Object.entries(obj)) {
            const input = document.getElementById(key);
            if(input) input.value = value;
        }
	});

	parentElement.appendChild(addButton);
}

function visibility(divId) {
    if(visibleDivId === divId) {
        visibleDivId = null;
    } else {
        visibleDivId = divId;
    }
    hide()
}

function hide(){
    var divId, div;
    for(let i = 0; i < divs.length; i++) {
        divId = divs[i];
        div = document.getElementById(divId);

        if(visibleDivId === divId) {
            div.style.display = "block";
        } else {
            div.style.display = "none";
        }
    }
}

async function sendNewUser(btn){
    const newName = document.getElementById('newName').value;
    const newFunds = document.getElementById('newBalance').value;
    const newPassw = document.getElementById('password').value;
    const newDropdown = document.getElementById('dropdown');
    
    const yesno = newDropdown.value;
    const newUser = {Username: newName, Balance: newFunds, Password: newPassw, isAdmin: yesno};

    const response = await fetch (urlLocalHost + "/api/admin/addNewUser", {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(newUser)
    });

    if(!response.ok) {
        alert("Ungültige Anfrage, bitte versuchen Sie es nochmal.");
    } else {
        alert("Der User mit Username: " + newName + " war zum Userliste hinzugefügt.");
        
        document.getElementById('newName').value = '';
        document.getElementById('newBalance').value = '';
        document.getElementById('password').value = '';
    }
}