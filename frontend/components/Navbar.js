const Navbar = {
  props: ['currentUser'],
  emits: ['navigate', 'logout'],
  template: `
    <nav class="navbar">
      <span class="navbar-brand" @click="$emit('navigate', 'home')">Backoffice</span>
      <div class="navbar-links">
        <button class="nav-btn" @click="$emit('navigate', 'home')">Catalogue</button>
        <template v-if="!currentUser">
          <button class="nav-btn" @click="$emit('navigate', 'login')">Connexion</button>
          <button class="nav-btn accent" @click="$emit('navigate', 'register')">Créer un compte</button>
        </template>
        <template v-else>
          <button class="nav-btn" @click="$emit('navigate', 'profile')">{{ currentUser.username }}</button>
          <button v-if="currentUser.role === 'ADMIN'" class="nav-btn" @click="$emit('navigate', 'admin')">Administration</button>
          <button class="nav-btn danger" @click="$emit('logout')">Déconnexion</button>
        </template>
      </div>
    </nav>
  `
};
