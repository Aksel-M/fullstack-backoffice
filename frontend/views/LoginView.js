const LoginView = {
  emits: ['login-success', 'navigate'],
  data() { return { email: '', password: '', error: '', loading: false }; },
  methods: {
    async submit() {
      this.error = ''; this.loading = true;
      try {
        const res = await api.login({ email: this.email, password: this.password });
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify({ username: res.username, role: res.role, userId: res.userId }));
        this.$emit('login-success', { username: res.username, role: res.role, userId: res.userId });
      } catch(e) { this.error = e.message; }
      finally { this.loading = false; }
    }
  },
  template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        <div class="auth-logo"></div>
        <p class="auth-title">Connexion</p>
        <p class="auth-sub">Entrez vos identifiants pour accéder à votre espace.</p>
        <div v-if="error" class="alert alert-error">{{ error }}</div>
        <div class="form-group">
          <label>Adresse e-mail</label>
          <input type="email" v-model="email" placeholder="vous@exemple.com" @keyup.enter="submit" />
        </div>
        <div class="form-group" style="margin-bottom:1.5rem">
          <label>Mot de passe</label>
          <input type="password" v-model="password" placeholder="••••••••" @keyup.enter="submit" />
        </div>
        <button class="btn btn-primary btn-full" @click="submit" :disabled="loading">
          {{ loading ? 'Connexion...' : 'Se connecter' }}
        </button>
        <p class="auth-divider">Pas encore de compte ? <span class="auth-link" @click="$emit('navigate','register')">Créer un compte</span></p>
      </div>
    </div>
  `
};
