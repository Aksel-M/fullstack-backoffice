const { createApp, ref, computed, onMounted } = Vue;

createApp({
  components: { Navbar, LoginView, RegisterView, HomeView, ProductDetailView, UserProfileView, AdminView },
  setup() {
    const route = ref('home');
    const productId = ref(null);
    const currentUser = ref(api.getUser());

    function navigate(to) {
      if (to.startsWith('product-')) {
        productId.value = parseInt(to.split('-')[1]);
        route.value = 'product-detail';
      } else {
        route.value = to;
      }
    }

    function onLogin(user) {
      currentUser.value = user;
      route.value = 'home';
    }

    function logout() {
      api.logout();
      currentUser.value = null;
      route.value = 'home';
    }

    return { route, productId, currentUser, navigate, onLogin, logout };
  },
  template: `
    <Navbar :current-user="currentUser" @navigate="navigate" @logout="logout" />
    <LoginView v-if="route==='login'" @login-success="onLogin" @navigate="navigate" />
    <RegisterView v-else-if="route==='register'" @navigate="navigate" />
    <HomeView v-else-if="route==='home'" :current-user="currentUser" @navigate="navigate" />
    <ProductDetailView v-else-if="route==='product-detail'" :product-id="productId" :current-user="currentUser" @navigate="navigate" />
    <UserProfileView v-else-if="route==='profile'" :current-user="currentUser" @navigate="navigate" />
    <AdminView v-else-if="route==='admin'" :current-user="currentUser" />
  `
}).mount('#app');
