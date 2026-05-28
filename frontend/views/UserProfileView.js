const UserProfileView = {
  props: ['currentUser'],
  emits: ['navigate'],
  data() {
    return {
      orders: [], loading: true,
      statusLabels: { PENDING:'En attente', PROCESSING:'En cours de traitement', SHIPPED:'Expédié', DELIVERED:'Livré' }
    };
  },
  mounted() { this.load(); },
  methods: {
    async load() {
      try { this.orders = await api.getMyOrders(); }
      catch(e) { console.error(e); }
      finally { this.loading = false; }
    },
    badgeClass(s) { return 'badge badge-' + s.toLowerCase(); },
    formatDate(d) {
      if (!d) return '—';
      return new Date(d).toLocaleDateString('fr-FR', { day:'2-digit', month:'short', year:'numeric' });
    },
    totalDepense() {
      return this.orders.reduce((s, o) => s + (o.totalAmount || 0), 0).toFixed(2);
    }
  },
  template: `
    <div class="container">
      <div class="page-header">
        <h1>Mon espace</h1>
        <p>Gérez votre profil et suivez vos commandes.</p>
      </div>

      <div style="display:grid;grid-template-columns:280px 1fr;gap:2rem;align-items:start">

        <!-- Sidebar profil -->
        <div>
          <div class="card" style="margin-bottom:1rem">
            <div class="section-head"><h2>Profil</h2></div>
            <div class="profile-header" style="margin-bottom:1rem">
              <div class="profile-avatar">{{ currentUser.username[0].toUpperCase() }}</div>
              <div class="profile-info">
                <h2>{{ currentUser.username }}</h2>
                <span><span :class="'badge badge-'+currentUser.role.toLowerCase()">{{ currentUser.role }}</span></span>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="section-head"><h2>Résumé</h2></div>
            <div style="display:flex;flex-direction:column;gap:12px">
              <div style="display:flex;justify-content:space-between;font-size:13px">
                <span style="color:var(--muted)">Commandes passées</span>
                <strong>{{ orders.length }}</strong>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:13px">
                <span style="color:var(--muted)">Total dépensé</span>
                <strong>{{ totalDepense() }} €</strong>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:13px">
                <span style="color:var(--muted)">Statut compte</span>
                <span style="color:var(--success);font-weight:500">Actif</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Historique commandes -->
        <div>
          <div class="section-block">
            <div class="section-head">
              <h2>Historique des commandes</h2>
              <span>{{ orders.length }} commande(s)</span>
            </div>

            <div v-if="loading" class="loader">Chargement...</div>

            <div v-else-if="orders.length === 0" class="empty">
              <p class="empty-title">Aucune commande pour le moment</p>
              <p class="empty-sub">Parcourez le catalogue et passez votre première commande.</p>
              <button class="btn btn-primary" @click="$emit('navigate','home')">Voir le catalogue</button>
            </div>

            <div v-else class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Réf.</th>
                    <th>Produit</th>
                    <th>Qté</th>
                    <th>Total</th>
                    <th>Statut</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="o in orders" :key="o.id">
                    <td style="color:var(--muted)">#{{ o.id }}</td>
                    <td style="font-weight:500">{{ o.product?.name || '—' }}</td>
                    <td>{{ o.quantite }}</td>
                    <td style="font-weight:500">{{ o.totalAmount?.toFixed(2) }} €</td>
                    <td><span :class="badgeClass(o.status)">{{ statusLabels[o.status] }}</span></td>
                    <td style="color:var(--muted)">{{ formatDate(o.orderDate) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  `
};
