// Only signed-in users of approved companies may stay on the dashboard
document.documentElement.style.visibility = 'hidden';
(async () => {
  try {
    const { data } = await db.auth.getSession();
    if (!data.session || await companyStatus(data.session.user.id) !== 'approved') {
      location.replace('login.html');
      return;
    }
    document.documentElement.style.visibility = '';
  } catch (err) {
    location.replace('login.html');
  }
})();

document.querySelector('header a[href="index.html"]')?.addEventListener('click', async (e) => {
  e.preventDefault();
  await db.auth.signOut();
  location.href = 'index.html';
});