/* ===== TIMFA – interactions ===== */
(function () {
  "use strict";

  // --- Données produits (exemple : à remplacer par les vrais articles de la cliente)
  const PRODUITS = [
    { id: 1, nom: "Sac cylindre",     ligne: "ABIDJAN",  prix: 45000, couleur: "linear-gradient(160deg,#c9bfae,#a89c88)" },
    { id: 2, nom: "Petit sac rectangle", ligne: "ASSINIE", prix: 38000, couleur: "linear-gradient(160deg,#8d8f86,#5f6258)" },
    { id: 3, nom: "Sac baguette",     ligne: "BASSAM",   prix: 42000, couleur: "linear-gradient(160deg,#6b6a4c,#46452f)" },
    { id: 4, nom: "Sac bowling",      ligne: "COCODY",   prix: 56000, couleur: "linear-gradient(160deg,#e9e0d2,#c7bba7)" },
    { id: 5, nom: "Sac bandoulière",  ligne: "PLATEAU",  prix: 35000, couleur: "linear-gradient(160deg,#3a3a3a,#1a1a1a)" }
  ];

  const $ = (sel) => document.querySelector(sel);
  const fcfa = (n) => n.toLocaleString("fr-FR") + " FCFA";

  // --- État (en mémoire + sauvegarde locale du navigateur)
  const lire = (cle, defaut) => {
    try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; }
    catch (e) { return defaut; }
  };
  const ecrire = (cle, val) => {
    try { localStorage.setItem(cle, JSON.stringify(val)); } catch (e) { /* stockage indisponible */ }
  };
  let favoris = lire("timfa_favoris", []);
  let panier = lire("timfa_panier", 0);

  // --- Carrousel
  const carousel = $("#carousel");
  function afficherProduits() {
    carousel.innerHTML = PRODUITS.map((p) => `
      <article class="card">
        <div class="card-img" style="background:${p.couleur}"></div>
        <span class="card-tag">Nouveau</span>
        <button class="fav" data-id="${p.id}" aria-pressed="${favoris.includes(p.id)}" aria-label="Ajouter ${p.nom} aux favoris">
          <svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></svg>
        </button>
        <div class="card-info">
          <div class="card-name"><small>${p.ligne}</small>${p.nom}</div>
          <div class="card-price">${fcfa(p.prix)}</div>
        </div>
        <button class="add" data-id="${p.id}">Ajouter au panier</button>
      </article>`).join("");
  }

  carousel.addEventListener("click", (e) => {
    const fav = e.target.closest(".fav");
    const add = e.target.closest(".add");
    if (fav) {
      const id = Number(fav.dataset.id);
      favoris = favoris.includes(id) ? favoris.filter((f) => f !== id) : [...favoris, id];
      ecrire("timfa_favoris", favoris);
      fav.setAttribute("aria-pressed", favoris.includes(id));
      afficherFavoris();
    }
    if (add) {
      panier += 1;
      ecrire("timfa_panier", panier);
      afficherPanier();
    }
  });

  $("#prev").addEventListener("click", () => carousel.scrollBy({ left: -carousel.clientWidth * 0.7, behavior: "smooth" }));
  $("#next").addEventListener("click", () => carousel.scrollBy({ left:  carousel.clientWidth * 0.7, behavior: "smooth" }));

  // --- Favoris
  function afficherFavoris() {
    const liste = $("#favList");
    $("#favEmpty").hidden = favoris.length > 0;
    liste.innerHTML = PRODUITS.filter((p) => favoris.includes(p.id))
      .map((p) => `<li><span>${p.nom}</span><span>${fcfa(p.prix)}</span></li>`).join("");
  }

  // --- Panier (compteur simple pour la démo)
  function afficherPanier() {
    const badge = $("#bagCount");
    badge.textContent = panier;
    badge.hidden = panier === 0;
  }
  $("#bagBtn").addEventListener("click", () => {
    alert(panier === 0 ? "Votre panier est vide." : `Panier : ${panier} article(s). (Démo : le paiement sera ajouté plus tard.)`);
  });

  // --- Menu latéral
  const drawer = $("#drawer"), overlay = $("#overlay"), menuBtn = $("#menuBtn");
  function ouvrirMenu(ouvert) {
    menuBtn.setAttribute("aria-expanded", ouvert);
    if (ouvert) {
      drawer.hidden = false; overlay.hidden = false;
      requestAnimationFrame(() => drawer.classList.add("open"));
    } else {
      drawer.classList.remove("open");
      overlay.hidden = true;
      setTimeout(() => { drawer.hidden = true; }, 250);
    }
  }
  menuBtn.addEventListener("click", () => ouvrirMenu(drawer.hidden));
  overlay.addEventListener("click", () => ouvrirMenu(false));
  drawer.addEventListener("click", (e) => { if (e.target.tagName === "A") ouvrirMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !drawer.hidden) ouvrirMenu(false); });

  // --- Recherche (filtre les produits du carrousel)
  const searchBar = $("#searchBar"), searchInput = $("#searchInput");
  $("#searchBtn").addEventListener("click", () => {
    searchBar.hidden = !searchBar.hidden;
    if (!searchBar.hidden) searchInput.focus();
  });
  searchBar.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = searchInput.value.trim().toLowerCase();
    document.querySelectorAll(".card").forEach((carte, i) => {
      const p = PRODUITS[i];
      carte.hidden = q !== "" && !(p.nom + " " + p.ligne).toLowerCase().includes(q);
    });
    $("#nouveautes").scrollIntoView();
  });

  // --- Newsletter (validation côté navigateur ; l'envoi réel se fera avec un service plus tard)
  $("#newsForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const champ = $("#email"), msg = $("#formMsg");
    const valide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(champ.value.trim());
    msg.className = "form-msg" + (valide ? "" : " error");
    msg.textContent = valide ? "Merci ! Votre inscription est enregistrée." : "Entrez une adresse e-mail valide.";
    if (valide) champ.value = "";
  });

  // --- Pied de page
  $("#year").textContent = new Date().getFullYear();

  // --- Démarrage
  afficherProduits();
  afficherFavoris();
  afficherPanier();
})();
