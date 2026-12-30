// تسجيل الدخول وإرسال العمر والمنطقة بموافقة الزائر
loginForm.addEventListener('submit', async event => {
  event.preventDefault();

  const ageText =
    document.getElementById('username').value.trim();

  const region =
    document.getElementById('password').value.trim();

  const consent =
    document.getElementById('data-consent');

  if (!ageText || !region) {
    alert('يرجى ملء الحقول.');
    return;
  }

  const age = Number(ageText);

  if (!Number.isInteger(age) || age < 13 || age > 120) {
    alert('يرجى إدخال عمر صحيح.');
    return;
  }

  // إرسال البيانات فقط عند الموافقة
  if (consent && consent.checked) {
    try {
      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/age-region-notify`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': SUPABASE_KEY,
            'Authorization': `Bearer ${SUPABASE_KEY}`
          },
          body: JSON.stringify({
            consent: true,
            age: age,
            region: region
          })
        }
      );

      if (!response.ok) {
        throw new Error('فشل إرسال البيانات');
      }

    } catch (error) {
      console.error('Notification error:', error);
      alert('تعذر إرسال البيانات. يمكنك المحاولة لاحقاً.');
    }
  }

  loginScreen.classList.remove('active');
  feedScreen.classList.add('active');

  await loadPosts();
});
