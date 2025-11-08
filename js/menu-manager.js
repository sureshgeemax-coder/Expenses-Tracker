// Get menu items from localStorage
function getMenuItems() {
    const items = localStorage.getItem('menuItems');
    return items ? JSON.parse(items) : [];
}

// Save menu items to localStorage
function saveMenuItems(items) {
    localStorage.setItem('menuItems', JSON.stringify(items));
}

// Get next ID for new menu item
function getNextId() {
    const items = getMenuItems();
    if (items.length === 0) return 1;
    return Math.max(...items.map(item => item.id)) + 1;
}

// Convert image file to base64
function imageToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Render menu table
function renderMenuTable() {
    const tableBody = document.getElementById('menuTableBody');
    const menuItems = getMenuItems();

    tableBody.innerHTML = '';

    menuItems.forEach(item => {
        const row = document.createElement('tr');

        row.innerHTML = `
            <td><img src="${item.image}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=200&fit=crop'"></td>
            <td>${item.name}</td>
            <td>₹${item.price}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-edit" onclick="editItem(${item.id})">Edit</button>
                    <button class="btn-delete" onclick="deleteItem(${item.id})">Delete</button>
                </div>
            </td>
        `;

        tableBody.appendChild(row);
    });
}

// Add new menu item
async function addMenuItem(event) {
    event.preventDefault();

    const name = document.getElementById('itemName').value.trim();
    const price = parseFloat(document.getElementById('itemPrice').value);
    const imageFile = document.getElementById('itemImage').files[0];
    const itemId = document.getElementById('itemId').value;

    if (!name || !price || price <= 0) {
        alert('Please fill in all fields correctly.');
        return;
    }

    let imageData = '';
    if (imageFile) {
        try {
            imageData = await imageToBase64(imageFile);
        } catch (error) {
            alert('Error processing image. Please try again.');
            return;
        }
    } else if (!itemId) {
        // For new items, use open source placeholder if no image
        imageData = `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop`;
    }

    const menuItems = getMenuItems();

    if (itemId) {
        // Edit existing item
        const index = menuItems.findIndex(item => item.id === parseInt(itemId));
        if (index !== -1) {
            menuItems[index].name = name;
            menuItems[index].price = price;
            if (imageData) {
                menuItems[index].image = imageData;
            }
        }
    } else {
        // Add new item
        const newItem = {
            id: getNextId(),
            name: name,
            price: price,
            image: imageData || `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop`
        };
        menuItems.push(newItem);
    }

    saveMenuItems(menuItems);
    renderMenuTable();
    resetForm();
}

// Edit menu item
function editItem(itemId) {
    const menuItems = getMenuItems();
    const item = menuItems.find(i => i.id === itemId);

    if (!item) return;

    document.getElementById('itemId').value = item.id;
    document.getElementById('itemName').value = item.name;
    document.getElementById('itemPrice').value = item.price;
    document.getElementById('formTitle').textContent = 'Edit Item';
    document.getElementById('submitBtn').textContent = 'Update Item';
    document.getElementById('cancelBtn').style.display = 'inline-block';

    // Show existing image
    const imagePreview = document.getElementById('imagePreview');
    imagePreview.innerHTML = `<img src="${item.image}" alt="${item.name}">`;

    // Scroll to form
    document.querySelector('.add-item-form').scrollIntoView({ behavior: 'smooth' });
}

// Delete menu item
function deleteItem(itemId) {
    if (!confirm('Are you sure you want to delete this item?')) {
        return;
    }

    const menuItems = getMenuItems();
    const filteredItems = menuItems.filter(item => item.id !== itemId);
    saveMenuItems(filteredItems);
    renderMenuTable();
}

// Reset form
function resetForm() {
    document.getElementById('menuForm').reset();
    document.getElementById('itemId').value = '';
    document.getElementById('formTitle').textContent = 'Add New Item';
    document.getElementById('submitBtn').textContent = 'Add Item';
    document.getElementById('cancelBtn').style.display = 'none';
    document.getElementById('imagePreview').innerHTML = '';
}

// Preview image
function previewImage(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const imagePreview = document.getElementById('imagePreview');
            imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    }
}

// Initialize menu manager
document.addEventListener('DOMContentLoaded', function() {
    renderMenuTable();

    // Form event listeners
    document.getElementById('menuForm').addEventListener('submit', addMenuItem);
    document.getElementById('itemImage').addEventListener('change', previewImage);
    document.getElementById('cancelBtn').addEventListener('click', resetForm);
});

// Make functions available globally
window.editItem = editItem;
window.deleteItem = deleteItem;

