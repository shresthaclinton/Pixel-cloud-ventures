
const menu=document.querySelector('.menu');
const links=document.querySelector('.navlinks');
if(menu&&links){menu.addEventListener('click',()=>{links.classList.toggle('open');menu.setAttribute('aria-expanded',links.classList.contains('open')?'true':'false')})}
document.querySelectorAll('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());
const form=document.querySelector('#contact-form');
if(form){form.addEventListener('submit',e=>{e.preventDefault();const d=new FormData(form);const subject=encodeURIComponent('Project enquiry — '+d.get('name'));const body=encodeURIComponent(`Name: ${d.get('name')}\nEmail: ${d.get('email')}\nCompany: ${d.get('company')||'Not provided'}\nProject: ${d.get('project')}\n\n${d.get('message')}`);window.location.href=`mailto:hello@pixelcloudventures.com?subject=${subject}&body=${body}`;})}
