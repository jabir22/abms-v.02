// ================= Initial User Data =================
let userData = {
  profile_photo: document.getElementById("profilePhoto").src,
  name_en: document.getElementById("nameEnCell").innerText,
  name_bn: document.getElementById("nameBnCell").innerText,
  father_name: document.getElementById("fatherCell").innerText,
  mother_name: document.getElementById("motherCell").innerText,
  dob: document.getElementById("dobCell").innerText,
  gender: document.getElementById("genderCell").innerText,
  email: document.getElementById("emailCell").innerText,
  phone: document.getElementById("displayPhone").innerText,
  role: document.getElementById("displayRole").innerText,
  role_id: document.getElementById("displayRole").dataset.roleId,
  permanent_address: document.getElementById("permanentAddress").innerText,
  current_address: document.getElementById("currentAddress").innerText,
};

// ================= Populate DOM =================
function populateProfile() {
  document.getElementById("profilePhoto").src = userData.profile_photo;
  document.getElementById("displayName").innerText = userData.name_bn || "(নাম প্রয়োজন)";
  document.getElementById("displayRole").innerText = userData.role || "(পদবি প্রয়োজন)";
  document.getElementById("displayRole").dataset.roleId = userData.role_id || "";
  document.getElementById("displayPhone").innerText = userData.phone || "(মোবাইল নম্বর প্রয়োজন)";

  document.getElementById("nameEnCell").innerHTML = userData.name_en || '<span class="required-field">ইংরেজি নাম প্রয়োজন</span>';
  document.getElementById("nameBnCell").innerHTML = userData.name_bn || '<span class="required-field">বাংলা নাম প্রয়োজন</span>';
  document.getElementById("fatherCell").innerHTML = userData.father_name || '<span class="required-field">পিতার নাম প্রয়োজন</span>';
  document.getElementById("motherCell").innerHTML = userData.mother_name || '<span class="required-field">মাতার নাম প্রয়োজন</span>';
  document.getElementById("dobCell").innerHTML = userData.dob || '<span class="required-field">জন্মতারিখ প্রয়োজন</span>';
  document.getElementById("genderCell").innerHTML = userData.gender || '<span class="required-field">লিঙ্গ নির্বাচন করুন</span>';
  document.getElementById("emailCell").innerHTML = userData.email || '<span class="required-field">ইমেইল প্রয়োজন</span>';
  document.getElementById("phoneCell").innerHTML = userData.phone || '<span class="required-field">মোবাইল নম্বর প্রয়োজন</span>';
  document.getElementById("permanentAddress").innerHTML = userData.permanent_address || '<span class="required-field">স্থায়ী ঠিকানা প্রয়োজন</span>';
  document.getElementById("currentAddress").innerHTML = userData.current_address || '<span class="required-field">বর্তমান ঠিকানা প্রয়োজন</span>';
}

// ================= Modal Handling =================
let currentField = null;

function handleKeyPress(e) {
  const saveBtn = document.querySelector('.modal-save');
  if(e.key === 'Enter' && !e.shiftKey){
    e.preventDefault();
    if(!saveBtn.disabled) saveModal();
  } else if(e.key === 'Escape'){
    e.preventDefault();
    closeModal();
  }
}

function openModal(field){
  currentField = field;
  const modalOverlay = document.getElementById("modalOverlay");
  const modalBox = document.getElementById("genericModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");

  modalOverlay.classList.add("show");
  modalBox.classList.add("show");

  let value = userData[field] || "";

  switch(field){
    case "profile_photo":
      modalTitle.innerText = "প্রোফাইল ছবি পরিবর্তন";
      modalBody.innerHTML = `<input type="file" id="modalInput" accept="image/*">`;
      break;

    case "password":
      modalTitle.innerText = "পাসওয়ার্ড পরিবর্তন";
      modalBody.innerHTML = `<input type="password" id="modalInput" placeholder="নতুন পাসওয়ার্ড (6+ অক্ষর)">`;
      break;

    case "gender":
      modalTitle.innerText = "লিঙ্গ নির্বাচন";
      modalBody.innerHTML = `
        <select id="modalInput">
          <option value="">লিঙ্গ নির্বাচন করুন</option>
          <option value="পুরুষ" ${value==="পুরুষ"?"selected":""}>পুরুষ</option>
          <option value="মহিলা" ${value==="মহিলা"?"selected":""}>মহিলা</option>
          <option value="অন্যান্য" ${value==="অন্যান্য"?"selected":""}>অন্যান্য</option>
        </select>`;
      break;

    case "role":
      modalTitle.innerText = "পদবি নির্বাচন";
      modalBody.innerHTML = `<select id="modalInput"><option value="">লোড হচ্ছে...</option></select>`;
      fetch('/profile/roles/list')
        .then(res=>res.json())
        .then(data=>{
          if(data.success){
            const select = document.getElementById('modalInput');
            select.innerHTML = '<option value="">পদবি নির্বাচন করুন</option>' +
              data.roles.map(role => `<option value="${role.id}" ${role.id==userData.role_id?'selected':''}>${role.name}</option>`).join('');
          }
        }).catch(err=>console.error(err));
      break;

    default:
      let placeholder = "";
      if(field.includes("name")) placeholder = field.includes("en") ? "John Doe" : "জন ডো";
      if(field.includes("address")) placeholder = field.includes("permanent") ? "গ্রাম/মহল্লা, ডাকঘর, থানা, জেলা" : "বাসা/হোল্ডিং, রোড, এলাকা";
      if(field==="email") placeholder="example@domain.com";
      if(field==="phone") placeholder="01XXXXXXXXX";

      modalTitle.innerText = field.replace(/_/g,' ').toUpperCase();
      modalBody.innerHTML = `<input type="text" id="modalInput" value="${value}" placeholder="${placeholder}">`;

      if(field==="email") modalBody.querySelector('input').type="email";
      if(field==="phone"){
        const phoneInput = modalBody.querySelector('input');
        phoneInput.type="tel";
        phoneInput.maxLength = 11;
        phoneInput.oninput = function(){ this.value=this.value.replace(/[^0-9]/g,''); };
        phoneInput.addEventListener('input', function(){
          const isValid = this.value.length === 11 && this.value.startsWith('01');
          this.classList.toggle('invalid', !isValid);
          document.querySelector('.modal-save').disabled = !isValid;
        });
      }
      break;
  }

  const modalInput = modalBody.querySelector('input, textarea, select');
  if(modalInput){
    modalInput.addEventListener('keydown', handleKeyPress);
    modalInput.focus();
  }
}

// ================= Close Modal =================
async function closeModal(){
  const modalOverlay = document.getElementById("modalOverlay");
  const modalBox = document.getElementById("genericModal");
  const modalBody = document.getElementById("modalBody");
  const modalInput = modalBody.querySelector('input, textarea, select');
  if(modalInput) modalInput.removeEventListener('keydown', handleKeyPress);

  modalOverlay.style.animation = 'fadeOut 0.3s ease-out';
  modalBox.style.animation = 'fadeOut 0.3s ease-out';
  await new Promise(resolve=>setTimeout(resolve,300));
  modalOverlay.classList.remove("show");
  modalBox.classList.remove("show");
}

// ================= Input Validation =================
function validateInput(field, value){
  switch(field){
    case 'name_en':
      if(!value.trim()) return 'নাম খালি রাখা যাবে না';
      if(!/^[A-Za-z\s.]+$/.test(value)) return 'ইংরেজি নাম সঠিক নয়';
      return true;
    case 'name_bn':
    case 'father_name':
    case 'mother_name':
      if(!value.trim()) return 'নাম খালি রাখা যাবে না';
      if(!/^[\u0980-\u09FF\s.]+$/.test(value)) return 'বাংলা নাম সঠিক নয়';
      return true;
    case 'email':
      if(!value.trim()) return 'ইমেইল খালি';
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'ইমেইল সঠিক নয়';
      return true;
    case 'phone':
      if(!/^01[0-9]{9}$/.test(value)) return 'মোবাইল নম্বর সঠিক নয়';
      return true;
    case 'dob':
      if(!value) return 'জন্মতারিখ খালি';
      const age = Math.floor((new Date() - new Date(value))/(365.25*24*60*60*1000));
      if(age<18) return 'বয়স কমপক্ষে ১৮ বছর হতে হবে';
      return true;
    case 'permanent_address':
    case 'current_address':
      if(!value.trim()) return 'ঠিকানা খালি';
      if(value.length<10) return 'ঠিকানা খুব ছোট';
      return true;
    case 'password':
      if(!value.trim() || value.length < 6) return 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষর হতে হবে';
      return true;
    default:
      return true;
  }
}

// ================= Toast Notification =================
function showToast(message,type='success'){
  const toast=document.createElement('div');
  toast.className=`toast-notification ${type}`;
  toast.innerText=message;
  document.body.appendChild(toast);
  setTimeout(()=>{ toast.style.opacity='1'; },50);
  setTimeout(()=>{ toast.style.opacity='0'; toast.addEventListener('transitionend',()=>toast.remove()); },3000);
}

// ================= Confirm Popup =================
function showConfirmPopup(field,value,validationResult){
  return new Promise(resolve=>{
    const modalOverlay=document.createElement('div');
    modalOverlay.className='confirm-overlay';
    const errorMessage = validationResult!==true?validationResult:'';

    modalOverlay.innerHTML=`
      <div class="confirm-box ${errorMessage?'shake':''}">
        <h3>তথ্য যাচাই করুন</h3>
        <div class="confirm-content">
          <p><strong>${document.getElementById("modalTitle").innerText}:</strong></p>
          <p class="confirm-value">${value}</p>
          ${errorMessage?`<div class="validation-error"><p class="error-title">${errorMessage}</p></div>`:''}
        </div>
        <div class="confirm-buttons">
          <button class="btn-cancel"<i class="fas fa-times-circle"></i></button>
          <button class="btn-confirm" ${validationResult!==true?'disabled':''}>নিশ্চিত করুন</button>
        </div>
      </div>
    `;
    document.body.appendChild(modalOverlay);

    modalOverlay.querySelector('.btn-confirm').addEventListener('click',()=>{ document.body.removeChild(modalOverlay); resolve(true); });
    modalOverlay.querySelector('.btn-cancel').addEventListener('click',()=>{ document.body.removeChild(modalOverlay); resolve(false); });
  });
}

// ================= Save Modal Data =================
async function saveModal(){
  const input=document.getElementById("modalInput");
  const value = input.type==='file' ? input.files[0] : input.value;
  const userId = window.location.pathname.split("/").pop();
  const csrfToken=document.querySelector('meta[name="csrf-token"]').getAttribute('content');

  // ===== Password Update =====
  if(currentField==="password"){
    const validation = validateInput(currentField,value);
    if(validation!==true){ showToast(validation,'error'); return; }
    try{
      const res = await fetch(`/profile/update-password/${userId}`,{
        method:'POST',
        headers:{'Content-Type':'application/json','X-CSRF-TOKEN':csrfToken},
        body: JSON.stringify({ password: value })
      });
      const data = await res.json();
      if(data.success){ showToast('পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!','success'); closeModal(); }
      else showToast(data.message || 'পাসওয়ার্ড পরিবর্তন করা যায়নি','error');
    }catch(err){ console.error(err); showToast('পাসওয়ার্ড পরিবর্তন করতে সমস্যা হয়েছে','error'); }
    return;
  }

  // ===== Profile Photo Update =====
  if(currentField==="profile_photo" && value){
    const formData=new FormData();
    formData.append("profile_photo", value);
    try{
      const res = await fetch(`/profile/upload-photo/${userId}`,{method:"POST",body:formData, headers:{'X-CSRF-TOKEN':csrfToken}});
      const data = await res.json();
      if(data.success){ userData.profile_photo=data.profile_photo; populateProfile(); closeModal(); showToast("প্রোফাইল ছবি সফলভাবে আপডেট হয়েছে!",'success'); }
    }catch(err){ console.error(err); showToast("প্রোফাইল ছবি আপডেট করা যায়নি",'error'); }
    return;
  }

  // ===== Other Fields =====
  const validation = validateInput(currentField,value);
  const confirmed = await showConfirmPopup(currentField,value,validation===true?true:validation);
  if(!confirmed) return;
  if(validation!==true) return;

  // Update local state
  if(currentField==="role"){
    const selectedOption = input.options[input.selectedIndex];
    userData.role = selectedOption.text;
    userData.role_id = selectedOption.value;
  } else {
    userData[currentField] = value;
  }

  populateProfile();

  // Send update request
  try{
    // Only send fields that can be updated
    const payload = {
      name_en: userData.name_en,
      name_bn: userData.name_bn,
      father_name: userData.father_name,
      mother_name: userData.mother_name,
      dob: userData.dob,
      gender: userData.gender,
      email: userData.email,
      phone: userData.phone,
      role: userData.role,
      permanent_address: userData.permanent_address,
      current_address: userData.current_address
    };
    
    const res = await fetch(`/profile/update/${userId}`,{
      method:"POST",
      headers:{
        'Content-Type':'application/json',
        'X-CSRF-TOKEN':csrfToken
      },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if(data.success){
      Object.assign(userData,data.user || {});
      populateProfile();
      closeModal();
      showToast('তথ্য সফলভাবে সংরক্ষণ করা হয়েছে!','success');
    } else throw new Error(data.message || 'তথ্য সংরক্ষণ করা যায়নি');
  }catch(err){
    console.error(err);
    showToast('তথ্য সংরক্ষণ করা যায়নি! দয়া করে আবার চেষ্টা করুন।','error');
  }
}

// ================= On Page Load =================
document.addEventListener("DOMContentLoaded", populateProfile);
