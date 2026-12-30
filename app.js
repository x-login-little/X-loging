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

const logoSvg = `
<svg viewBox="0 0 120 100" aria-hidden="true">
    <path d="M18 15 L42 15 L102 85 L78 85 Z" fill="#ffffff"/>
    <path d="M22 85 L52 50 L64 64 L46 85 Z" fill="#38bdf8"/>
    <path d="M66 35 L84 15 L102 15 L76 47 Z" fill="#0ea5e9"/>
</svg>`;

const initialPosts = [
    {
        id: 1,
        name: 'RadAIBot',
        handle: '@RadAIBot · 2h',
        verified: true,
        text: 'مرحباً بكم في منصتنا الجديدة ✨\nنشارك معكم أجمل الصور والفيديوهات.',
        mediaType: 'image',
        mediaLabel: 'أفق المدينة ليلاً',
        comments: 24,
        reposts: 78,
        likes: 420,
        liked: true
    },
    {
        id: 2,
        name: 'RadAIBot',
        handle: '@RadAIBot · 1d',
        verified: true,
        text: 'شكراً لكم على دعمكم الدائم ❤️',
        mediaType: 'video',
        duration: '0:15',
        comments: 18,
        reposts: 52,
        likes: 310,
        liked: true
    }
];

let posts = [...initialPosts];

function renderPosts() {
    postsList.innerHTML = '';
    posts.forEach(post => {
        const card = document.createElement('article');
        card.className = 'post-card';

        let mediaHtml = '';
        if (post.mediaType === 'image') {
            mediaHtml = `<div class="post-media" aria-label="${post.mediaLabel || 'صورة'}">
                <span style="font-size:0.9rem;color:#e0f2fe;font-weight:600;">${post.mediaLabel || 'صورة مميزة'}</span>
            </div>`;
        } else if (post.mediaType === 'video') {
            mediaHtml = `<div class="post-media video-placeholder">
                <button class="play-btn" type="button" onclick="alert('تشغيل الفيديو تجريبياً')">▶</button>
                <span class="duration-tag">${post.duration || '0:15'}</span>
            </div>`;
        }

        card.innerHTML = `
            <div class="post-avatar">${logoSvg}</div>
            <div class="post-body">
                <div class="post-header">
                    <span class="post-name">${post.name}</span>
                    ${post.verified ? '<span class="verified-badge">✔</span>' : ''}
                    <span class="post-handle">${post.handle}</span>
                </div>
                <p class="post-text">${post.text}</p>
                ${mediaHtml}
                <div class="post-actions">
                    <button class="action-btn" type="button">💬 <span>${post.comments}</span></button>
                    <button class="action-btn" type="button">🔁 <span>${post.reposts}</span></button>
                    <button class="action-btn ${post.liked ? 'liked' : ''}" type="button" data-like-id="${post.id}">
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
            const target = posts.find(p => p.id === id);
            if (!target) return;
            target.liked = !target.liked;
            target.likes += target.liked ? 1 : -1;
            renderPosts();
        });
    });
}

// إظهار وإخفاء كلمة المرور
togglePasswordBtn.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
});

// تسجيل الدخول والانتقال للرئيسية
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    loginScreen.classList.remove('active');
    feedScreen.classList.add('active');
    renderPosts();
});

// نشر منشور جديد
publishBtn.addEventListener('click', () => {
    const text = postInput.value.trim();
    if (!text) return;

    const currentUser = document.getElementById('username').value.trim() || 'RadAIBot';
    posts.unshift({
        id: Date.now(),
        name: currentUser,
        handle: `@${currentUser.replace(/\s+/g, '')} · الآن`,
        verified: true,
        text: text,
        mediaType: null,
        comments: 0,
        reposts: 0,
        likes: 0,
        liked: false
    });
    postInput.value = '';
    renderPosts();
});

// التبديل بين التبويبات (لك / المتابعون)
document.querySelectorAll('.tab-btn').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
    });
});

// التركيز على مربع النشر عند الضغط على زر +
fabPost.addEventListener('click', () => {
    postInput.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// تسجيل الخروج للعودة إلى شاشة الدخول
logoutNav.addEventListener('click', () => {
    feedScreen.classList.remove('active');
    loginScreen.classList.add('active');
});

renderPosts();
