var contacts = [];
var editingId = null;
var selectedPhoto = "";

var addContactBtn = document.getElementById("addContactBtn");
var contactModal = document.getElementById("contactModal");
var contactForm = document.getElementById("contactForm");
var searchInput = document.getElementById("searchInput");
var clearSearch = document.getElementById("clearSearch");

var fullName = document.getElementById("fullName");
var phoneNumber = document.getElementById("phoneNumber");
var emailAddress = document.getElementById("emailAddress");
var contactAddress = document.getElementById("contactAddress");
var contactGroup = document.getElementById("contactGroup");
var contactNotes = document.getElementById("contactNotes");
var isFavorite = document.getElementById("isFavorite");
var isEmergency = document.getElementById("isEmergency");
var photoInput = document.getElementById("photoInput");
var photoPreview = document.getElementById("photoPreview");

function loadContacts() {
    var savedContacts = localStorage.getItem("contactHubContacts");
    contacts = savedContacts ? JSON.parse(savedContacts) : [];
}

function saveContacts() {
    localStorage.setItem("contactHubContacts", JSON.stringify(contacts));
}

function showModal() {
    contactModal.classList.add("show");
    document.body.style.overflow = "hidden";
}

function closeContactModal() {
    contactModal.classList.remove("show");
    document.body.style.overflow = "";
    contactForm.reset();
    selectedPhoto = "";
    photoPreview.innerHTML = '<i class="bi bi-person-fill"></i>';
    editingId = null;
    document.getElementById("modalTitle").textContent = "Add New Contact";
    document.getElementById("saveButtonText").textContent = "Save Contact";
}

function openAddModal() {
    closeContactModal();
    showModal();
}

function updatePhotoPreview(photo) {
    photoPreview.innerHTML = photo ? '<img src="' + photo + '" alt="Contact photo">' : '<i class="bi bi-person-fill"></i>';
}

function getInitials(name) {
    var words = name.trim().split(" ");
    var initials = "";
    for (var i = 0; i < words.length && i < 2; i++) {
        if (words[i] !== "") initials += words[i].charAt(0).toUpperCase();
    }
    return initials || "?";
}

function escapeText(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
        var replacements = {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"};
        return replacements[character];
    });
}

function renderContactPhoto(contact, small) {
    var className = small ? "mini-photo" : "contact-photo";
    if (contact.photo) {
        return '<div class="' + className + '"><img src="' + contact.photo + '" alt=""></div>';
    }
    return '<div class="' + className + '">' + getInitials(contact.name) + '</div>';
}

function countContacts(type) {
    var total = 0;
    for (var i = 0; i < contacts.length; i++) {
        if (contacts[i][type]) total++;
    }
    return total;
}

function renderSideList(elementId, type, emptyMessage) {
    var list = document.getElementById(elementId);
    list.innerHTML = "";
    var found = 0;

    for (var i = 0; i < contacts.length; i++) {
        if (contacts[i][type]) {
            found++;
            var row = document.createElement("div");
            row.className = "mini-contact";
            row.innerHTML = renderContactPhoto(contacts[i], true) +
                '<div><strong>' + escapeText(contacts[i].name) + '</strong><small>' +
                escapeText(contacts[i].phone) + '</small></div>';
            list.appendChild(row);
        }
    }

    if (found === 0) list.innerHTML = '<p class="side-empty">' + emptyMessage + '</p>';
}

function renderContacts() {
    var contactsList = document.getElementById("contactsList");
    var emptyState = document.getElementById("emptyState");
    var searchText = searchInput.value.toLowerCase().trim();
    var shownContacts = [];

    contactsList.innerHTML = "";

    for (var i = 0; i < contacts.length; i++) {
        var contact = contacts[i];
        if (contact.name.toLowerCase().includes(searchText) ||
            contact.phone.toLowerCase().includes(searchText) ||
            contact.email.toLowerCase().includes(searchText)) {
            shownContacts.push(contact);
        }
    }

    if (shownContacts.length === 0) {
        emptyState.style.display = "flex";
        if (contacts.length > 0 && searchText !== "") {
            emptyState.querySelector("strong").textContent = "No matching contacts";
            emptyState.querySelector("p").textContent = "Try another name, phone, or email";
        } else {
            emptyState.querySelector("strong").textContent = "No contacts found";
            emptyState.querySelector("p").textContent = 'Click "Add Contact" to get started';
        }
    } else {
        emptyState.style.display = "none";
    }

    for (var j = 0; j < shownContacts.length; j++) {
        var item = shownContacts[j];
        var card = document.createElement("article");
        card.className = "contact-card";

        var tags = "";
        if (item.group) tags += '<span class="contact-tag">' + escapeText(item.group) + '</span>';
        if (item.emergency) tags += '<span class="contact-tag emergency-tag">Emergency</span>';

        card.innerHTML = renderContactPhoto(item, false) +
            '<div class="contact-details"><h3>' + escapeText(item.name) + '</h3>' +
            '<p><i class="bi bi-telephone"></i> ' + escapeText(item.phone) + '</p>' +
            (item.email ? '<p><i class="bi bi-envelope"></i> ' + escapeText(item.email) + '</p>' : '') +
            (tags ? '<div class="contact-tags">' + tags + '</div>' : '') + '</div>' +
            '<div class="contact-actions">' +
            '<a href="tel:' + escapeText(item.phone) + '" aria-label="Call"><i class="bi bi-telephone-fill"></i></a>' +
            (item.email ? '<a href="mailto:' + escapeText(item.email) + '" aria-label="Email"><i class="bi bi-envelope-fill"></i></a>' : '') +
            '<button class="star-button ' + (item.favorite ? "active" : "") + '" onclick="toggleFavorite(' + item.id + ')" aria-label="Favorite"><i class="bi bi-star-fill"></i></button>' +
            '<button onclick="editContact(' + item.id + ')" aria-label="Edit"><i class="bi bi-pencil-fill"></i></button>' +
            '<button onclick="deleteContact(' + item.id + ')" aria-label="Delete"><i class="bi bi-trash-fill"></i></button></div>';

        contactsList.appendChild(card);
    }

    document.getElementById("totalCount").textContent = contacts.length;
    document.getElementById("favoriteCount").textContent = countContacts("favorite");
    document.getElementById("emergencyCount").textContent = countContacts("emergency");
    document.getElementById("contactsSubtitle").textContent = "Manage and organize your " + contacts.length + " contacts";

    renderSideList("favoritesList", "favorite", "No favorites yet");
    renderSideList("emergencyList", "emergency", "No emergency contacts");
}

function toggleFavorite(id) {
    for (var i = 0; i < contacts.length; i++) {
        if (contacts[i].id === id) {
            contacts[i].favorite = !contacts[i].favorite;
            break;
        }
    }
    saveContacts();
    renderContacts();
}

function editContact(id) {
    var contact = null;
    for (var i = 0; i < contacts.length; i++) {
        if (contacts[i].id === id) {
            contact = contacts[i];
            break;
        }
    }
    if (contact === null) return;

    editingId = id;
    fullName.value = contact.name;
    phoneNumber.value = contact.phone;
    emailAddress.value = contact.email;
    contactAddress.value = contact.address;
    contactGroup.value = contact.group;
    contactNotes.value = contact.notes;
    isFavorite.checked = contact.favorite;
    isEmergency.checked = contact.emergency;
    selectedPhoto = contact.photo || "";
    updatePhotoPreview(selectedPhoto);
    document.getElementById("modalTitle").textContent = "Edit Contact";
    document.getElementById("saveButtonText").textContent = "Update Contact";
    showModal();
}

function deleteContact(id) {
    var contactName = "";
    for (var i = 0; i < contacts.length; i++) {
        if (contacts[i].id === id) {
            contactName = contacts[i].name;
            break;
        }
    }

    Swal.fire({
        title: "Delete contact?",
        text: "Are you sure you want to delete " + contactName + "?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#e83b63",
        cancelButtonColor: "#8b909b",
        confirmButtonText: "Yes, delete it",
        cancelButtonText: "Cancel"
    }).then(function (result) {
        if (result.isConfirmed) {
            var updatedContacts = [];
            for (var i = 0; i < contacts.length; i++) {
                if (contacts[i].id !== id) updatedContacts.push(contacts[i]);
            }
            contacts = updatedContacts;
            saveContacts();
            renderContacts();
            Swal.fire({title:"Deleted!", text:"The contact has been deleted.", icon:"success", confirmButtonColor:"#7138ee"});
        }
    });
}

function validateContact() {
    var nameValue = fullName.value.trim();
    var phoneValue = phoneNumber.value.trim();
    var emailValue = emailAddress.value.trim();

    if (nameValue.length < 2) {
        Swal.fire("Check the name", "Please enter a valid full name.", "warning");
        fullName.focus();
        return false;
    }

    if (phoneValue.length < 7 || !/^[0-9+()\-\s]+$/.test(phoneValue)) {
        Swal.fire("Check the phone number", "Please enter a valid phone number.", "warning");
        phoneNumber.focus();
        return false;
    }

    if (emailValue !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
        Swal.fire("Check the email", "Please enter a valid email address.", "warning");
        emailAddress.focus();
        return false;
    }

    for (var i = 0; i < contacts.length; i++) {
        if (contacts[i].phone === phoneValue && contacts[i].id !== editingId) {
            Swal.fire("Phone already exists", "This phone number is already saved.", "warning");
            phoneNumber.focus();
            return false;
        }
    }
    return true;
}

contactForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!validateContact()) return;

    var wasEditing = editingId !== null;
    var contactData = {
        id: wasEditing ? editingId : Date.now(),
        name: fullName.value.trim(),
        phone: phoneNumber.value.trim(),
        email: emailAddress.value.trim(),
        address: contactAddress.value.trim(),
        group: contactGroup.value,
        notes: contactNotes.value.trim(),
        favorite: isFavorite.checked,
        emergency: isEmergency.checked,
        photo: selectedPhoto
    };

    if (!wasEditing) {
        contacts.push(contactData);
    } else {
        for (var i = 0; i < contacts.length; i++) {
            if (contacts[i].id === editingId) {
                contacts[i] = contactData;
                break;
            }
        }
    }

    saveContacts();
    closeContactModal();
    renderContacts();
    Swal.fire({
        title: wasEditing ? "Contact updated!" : "Contact added!",
        text: wasEditing ? "Contact details have been updated." : "Your new contact has been saved.",
        icon: "success",
        confirmButtonColor: "#7138ee"
    });
});

photoInput.addEventListener("change", function () {
    var file = photoInput.files[0];
    if (file) {
        var reader = new FileReader();
        reader.onload = function (event) {
            selectedPhoto = event.target.result;
            updatePhotoPreview(selectedPhoto);
        };
        reader.readAsDataURL(file);
    }
});

addContactBtn.addEventListener("click", openAddModal);
document.getElementById("closeModal").addEventListener("click", closeContactModal);
document.getElementById("cancelModal").addEventListener("click", closeContactModal);
contactModal.addEventListener("click", function (event) {
    if (event.target === contactModal) closeContactModal();
});
searchInput.addEventListener("input", function () {
    clearSearch.style.display = searchInput.value ? "block" : "none";
    renderContacts();
});
clearSearch.addEventListener("click", function () {
    searchInput.value = "";
    clearSearch.style.display = "none";
    renderContacts();
});

loadContacts();
renderContacts();
