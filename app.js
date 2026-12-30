

const loginScreen = document.getElementById('login-screen');
const feedScreen = document.getElementById('feed-screen');
const loginForm = document.getElementById('login-form');
const passwordInput = document.getElementById('password');
const togglePasswordBtn = document.getElementById('toggle-password');
const postInput = document.getElementById('post-input');
const publishBtn = document.getElementById('publish-btn');
const postsList = document.getElementById('posts-list');
const logoutNav = document.getElementById('logout-nav');
const fabPost = document.getElementById('fab-post');
const postImageInput = document.getElementById('post-image');

const SUPABASE_URL = 'https://mjlwmgchlzoisndhuwqg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_PXeHSJSHNdLMIboZw-rurA_YHt9YHLN';

let supabaseClient;
let posts = [];

const logoSvg = `
<svg viewBox="0 0 120 100" aria-hidden="true">
  <path d="M18 15 L42 15 L102 85 L78 85 Z" fill="#ffffff"/>
  <path d="M22 85 L52 50 L64 64 L46 85 Z" fill="#38bdf8"/>
  <path d="M66 35 L84 15 L102 15 L76 47 Z" fill="#0ea5e9"/>
</svg>`;

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[char]);
}

function loadSupabaseLibrary() {
  return new Promise((resolve, reject) => {
    if (window.supabase) return resolve();

    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
    script.onload = resolve;
    script.onerror = () => reject(new Error('تعذر تحميل مكتبة Supabase'));
    document.head.appendChild(script);
  });
}

const supabaseReady = loadSupabaseLibrary().then(() => {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
});

function showStatus(message) {
  let status = document.getElementById('database-status');

  if (!status) {
    status = document.createElement('p');
    status.id = 'database-status';
    status.style.cssText = 'padding:10px;text-align:center;color:#38bdf8;';
    postsList.parentNode.insertBefore(status, postsList);
  }

  status.textContent = message;
}

async function loadPosts() {
  try {
    await supabaseReady;

    const { data, error } = await supabaseClient
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    posts = data.map(item => ({
      id: item.id,
      name: item.user_name || 'زائر',
      handle: '@' + (item.user_name || 'زائر'),
      verified: false,
      text: item.content,
      imageUrl: item.image_url,
      comments: 0,
      reposts: 0,
      likes: 0,
      liked: false
    }));

    renderPosts();
    showStatus(posts.length ? '' : 'لا توجد منشورات حتى الآن.');
  } catch (error) {
    console.error('Supabase error:', error);
    showStatus('تعذر تحميل المنشورات. تحقق من الاتصال والإعدادات.');
  }
}

function renderPosts() {
  postsList.innerHTML = '';

  posts.forEach(post => {
    const card = document.createElement('article');
    card.className = 'post-card';

    const mediaHtml = post.imageUrl
      ? `<img class="post-media"
          src="${escapeHTML(post.imageUrl)}"
          alt="صورة المنشور"
          style="max-width:100%;height:auto;">`
      : '';

    card.innerHTML = `
      <div class="post-avatar">${logoSvg}</div>
      <div class="post-body">
        <div class="post-header">
          <span class="post-name">${escapeHTML(post.name)}</span>
          <span class="post-handle">${escapeHTML(post.handle)}</span>
        </div>
        <p class="post-text">${escapeHTML(post.text)}</p>
        ${mediaHtml}
        <div class="post-actions">
          <button class="action-btn" type="button">💬 <span>${post.comments}</span></button>
          <button class="action-btn" type="button">🔁 <span>${post.reposts}</span></button>
          <button class="action-btn ${post.liked ? 'liked' : ''}"
            type="button" data-like-id="${post.id}">
            ${post.liked ? '❤️' : '🤍'} <span>${post.likes}</span>
          </button>
          <button class="action-btn" type="button">↗</button>
        </div>
      </div>
    `;

    postsList.appendChild(card);
  });

  document.querySelectorAll('[data-like-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.likeId);
      const target = posts.find(post => post.id === id);
      if (!target) return;

      target.liked = !target.liked;
      target.likes += target.liked ? 1 : -1;
      renderPosts();
    });
  });
}

// إزالة زر إظهار كلمة المرور القديم
togglePasswordBtn?.remove();

// تسجيل الدخول وإرسال المعلومات بعد الموافقة
loginForm.addEventListener('submit', async event => {
  event.preventDefault();

  const age = document.getElementById('username').value.trim();
  const region = passwordInput.value.trim();
  const consent = document.getElementById('data-consent');

  if (!age || age.length > 50) {
    alert('اكتب العمر أو المعلومات المطلوبة.');
    return;
  }

  if (!region || region.length > 100) {
    alert('اكتب المنطقة بشكل صحيح.');
    return;
  }

  if (!consent || !consent.checked) {
    alert('يجب الموافقة قبل إرسال المعلومات.');
    return;
  }

  const submitBtn = loginForm.querySelector('[type="submit"]');
  if (submitBtn) submitBtn.disabled = true;

  try {
    const response = await fetch(
      'https://mjlwmgchlzoisndhuwqg.supabase.co/functions/v1/age-region-notify',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`
        },
        body: JSON.stringify({
          consent: true,
          age,
          region
        })
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.error || 'فشل الإرسال');
    }

    loginScreen.classList.remove('active');
    feedScreen.classList.add('active');
    await loadPosts();

  } catch (error) {
    console.error('Login error:', error);
    alert('لم يتم إرسال المعلومات. تحقق من إعدادات Supabase.');
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
});

// نشر المنشورات والصور
publishBtn.addEventListener('click', async () => {
  const content = postInput.value.trim();
  const file = postImageInput?.files?.[0];

  if (!content && !file) {
    showStatus('اكتب منشوراً أو اختر صورة.');
    return;
  }

  if (file && !file.type.startsWith('image/')) {
    showStatus('اختر ملف صورة صالحاً.');
    return;
  }

  if (file && file.size > 5 * 1024 * 1024) {
    showStatus('حجم الصورة يجب ألا يتجاوز 5 ميغابايت.');
    return;
  }

  const currentUser =
    document.getElementById('username').value.trim() || 'زائر';

  publishBtn.disabled = true;
  showStatus('جارٍ نشر المنشور...');

  try {
    await supabaseReady;

    let imageUrl = null;

    if (file) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const filePath = `${Date.now()}-${safeName}`;

      const { error: uploadError } = await supabaseClient.storage
        .from('post-images')
        .upload(filePath, file, {
          upsert: false,
          contentType: file.type
        });

      if (uploadError) throw uploadError;

      const { data } = supabaseClient.storage
        .from('post-images')
        .getPublicUrl(filePath);

      imageUrl = data.publicUrl;
    }

    const { error } = await supabaseClient
      .from('posts')
      .insert({
        content: content || 'صورة',
        user_name: currentUser,
        image_url: imageUrl
      });

    if (error) throw error;

    postInput.value = '';
    if (postImageInput) postImageInput.value = '';

    await loadPosts();
    showStatus('تم نشر المنشور بنجاح.');

  } catch (error) {
    console.error('Publish error:', error);
    showStatus('فشل النشر. تحقق من إعدادات Storage والاتصال.');
  } finally {
    publishBtn.disabled = false;
  }
});

// التبويبات
document.querySelectorAll('.tab-btn').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn')
      .forEach(item => item.classList.remove('active'));
    tab.classList.add('active');
  });
});

// زر منشور جديد
fabPost.addEventListener('click', () => {
  postInput.focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// تسجيل الخروج
logoutNav.addEventListener('click', () => {
  feedScreen.classList.remove('active');
  loginScreen.classList.add('active');
});

// تحميل المنشورات
supabaseReady
  .then(loadPosts)
  .catch(error => {
    console.error(error);
    showStatus('تعذر الاتصال بـ Supabase.');
  });

// تحديث المنشورات كل 30 ثانية
setInterval(() => {
  if (feedScreen.classList.contains('active')) {
    loadPosts();
  }
}, 30000);

