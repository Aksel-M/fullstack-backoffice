const RegisterView = {
  emits: ['navigate'],
  data() {
    return { username: '', email: '', password: '', error: '', success: '', loading: false };
  },
  methods: {
    async submit() {
      this.error = ''; this.success = ''; this.loading = true;
      try {
        await api.register({ username: this.username, email: this.email, password: this.password });
        this.success = 'Compte créé avec succès. Vous pouvez maintenant vous connecter.';
        setTimeout(() => this.$emit('navigate', 'login'), 1800);
      } catch(e) { this.error = e.message; }
      finally { this.loading = false; }
    }
  },
  template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        <p class="auth-title">Créer un compte</p>
        <p class="auth-sub">Renseignez vos informations pour vous inscrire.</p>
        <div v-if="error" class="alert alert-error">{{ error }}</div>
        <div v-if="success" class="alert alert-success">{{ success }}</div>
        <div class="form-group">
          <label>Nom d'utilisateur</label>
          <input v-model="username" placeholder="johndoe" />
        </div>
        <div class="form-group">
          <label>Adresse e-mail</label>
          <input type="email" v-model="email" placeholder="vous@exemple.com" />
        </div>
        <div class="form-group">
          <label>Mot de passe</label>
          <input type="password" v-model="password" placeholder="••••••••" />
        </div>
        <button class="btn btn-primary btn-full" @click="submit" :disabled="loading">
          {{ loading ? 'Création...' : "S'inscrire" }}
        </button>
        <p class="auth-divider">Déjà un compte ? <span class="auth-link" @click="$emit('navigate','login')">Se connecter</span></p>
      </div>
    </div>
  `
};
