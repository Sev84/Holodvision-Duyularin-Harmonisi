/* ==========================================================================
   DUYU SENSE Mobile — Firebase Auth (Google Sign-In), Cloud Photo Memory &
   Live Türkiye Usage Telemetry Module
   ========================================================================== */
(function () {
  "use strict";

  window.DUYU_LIVE_WEB_URL = "https://duyu-sense-mobile-93802979559.europe-west2.run.app";

  // Normalize 127.0.0.1 to localhost for Firebase Auth OAuth domain compatibility
  try {
    var currentUrl = new URL(window.location.href);
    if (currentUrl.hostname === "127.0.0.1") {
      currentUrl.hostname = "localhost";
      window.location.replace(currentUrl.toString());
      return;
    }
  } catch (e) {}

  var OperationType = {
    CREATE: "create",
    UPDATE: "update",
    DELETE: "delete",
    LIST: "list",
    GET: "get",
    WRITE: "write"
  };

  var TURKEY_CITIES = [
    "İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Adana", "Konya",
    "Gaziantep", "Şanlıurfa", "Kocaeli", "Mersin", "Diyarbakır", "Hatay",
    "Manisa", "Kayseri", "Samsun", "Balıkesir", "Kahramanmaraş", "Van",
    "Aydın", "Tekirdağ", "Sakarya", "Denizli", "Muğla", "Eskişehir",
    "Trabzon", "Ordu", "Erzurum", "Malatya", "Afyonkarahisar", "Sivas",
    "Batman", "Tokat", "Zonguldak", "Elazığ", "Çanakkale", "Isparta",
    "Çorum", "Edirne", "Rize", "Kars", "Mardin", "Diğer İl", "Yurt Dışı"
  ];

  var cloudState = {
    sdkReady: false,
    sdkError: null,
    app: null,
    auth: null,
    db: null,
    fbMod: null,
    user: null,
    myStat: null,
    allUserStats: [],
    myWorks: [],
    publicWorks: [],
    selectedCity: "İstanbul",
    unsubStats: null,
    unsubMyWorks: null,
    unsubPublicWorks: null,
    listeners: []
  };

  function emitChange() {
    cloudState.listeners.forEach(function (fn) {
      try { fn(getPublicSnapshot()); } catch (e) {}
    });
  }

  function getPublicSnapshot() {
    var totalUsers = cloudState.allUserStats.length;
    var activePlayers = 0;
    var totalPlays = 0;
    var totalScans = 0;
    var totalSavedWorks = 0;
    var trUsers = 0;
    var cityMap = {};

    cloudState.allUserStats.forEach(function (s) {
      var plays = Number(s.playCount) || 0;
      var scans = Number(s.scanCount) || 0;
      var saved = Number(s.savedWorkCount) || 0;
      if (plays > 0) activePlayers += 1;
      totalPlays += plays;
      totalScans += scans;
      totalSavedWorks += saved;
      if (s.countryCode === "TR") {
        trUsers += 1;
        var city = String(s.city || "İstanbul").slice(0, 48);
        cityMap[city] = (cityMap[city] || 0) + 1;
      }
    });

    var topCities = Object.keys(cityMap)
      .map(function (c) { return { city: c, count: cityMap[c] }; })
      .sort(function (a, b) { return b.count - a.count; })
      .slice(0, 6);

    return {
      sdkReady: cloudState.sdkReady,
      sdkError: cloudState.sdkError,
      user: cloudState.user ? {
        uid: cloudState.user.uid,
        displayName: cloudState.user.displayName || "Kullanıcı",
        email: cloudState.user.email || "",
        photoURL: cloudState.user.photoURL || ""
      } : null,
      selectedCity: (cloudState.myStat && cloudState.myStat.city) || cloudState.selectedCity,
      myWorks: cloudState.myWorks.slice(),
      publicWorks: cloudState.publicWorks.slice(),
      metrics: {
        totalUsers: totalUsers,
        activePlayers: activePlayers,
        totalPlays: totalPlays,
        totalScans: totalScans,
        totalSavedWorks: totalSavedWorks,
        trUsers: trUsers,
        trRatioPct: totalUsers > 0 ? Math.round((trUsers / totalUsers) * 100) : 100,
        topCities: topCities
      }
    };
  }

  function handleFirestoreError(error, operationType, path) {
    var u = cloudState.auth ? cloudState.auth.currentUser : null;
    var errInfo = {
      error: error instanceof Error ? error.message : String(error),
      operationType: operationType,
      path: path,
      authInfo: {
        userId: u ? u.uid : null,
        email: u ? u.email : null,
        emailVerified: u ? u.emailVerified : null,
        isAnonymous: u ? u.isAnonymous : null,
        tenantId: u ? u.tenantId : null,
        providerInfo: (u && u.providerData)
          ? u.providerData.map(function (p) { return { providerId: p.providerId, email: p.email }; })
          : []
      }
    };
    console.error("Firestore Error: ", JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
  }

  function cleanupSubscriptions() {
    if (cloudState.unsubStats) { cloudState.unsubStats(); cloudState.unsubStats = null; }
    if (cloudState.unsubMyWorks) { cloudState.unsubMyWorks(); cloudState.unsubMyWorks = null; }
    if (cloudState.unsubPublicWorks) { cloudState.unsubPublicWorks(); cloudState.unsubPublicWorks = null; }
    cloudState.allUserStats = [];
    cloudState.myWorks = [];
    cloudState.publicWorks = [];
    cloudState.myStat = null;
  }

  function toMillis(ts) {
    if (!ts) return 0;
    if (typeof ts.toMillis === "function") return ts.toMillis();
    if (typeof ts.seconds === "number") return ts.seconds * 1000;
    var parsed = Date.parse(String(ts));
    return isNaN(parsed) ? 0 : parsed;
  }

  async function ensureMyUserStatDoc(user) {
    if (!cloudState.db || !cloudState.fbMod || !user) return;
    var fb = cloudState.fbMod;
    var statRef = fb.doc(cloudState.db, "userStats", user.uid);
    var path = "userStats/" + user.uid;
    try {
      var snap = await fb.getDoc(statRef);
      var cleanName = String(user.displayName || "DUYU Kullanıcısı").trim().slice(0, 80) || "DUYU Kullanıcısı";
      var city = cloudState.selectedCity || "İstanbul";
      var country = city === "Yurt Dışı" ? "OTHER" : "TR";

      if (!snap.exists()) {
        var initialDoc = {
          uid: user.uid,
          displayName: cleanName,
          countryCode: country,
          city: city,
          playCount: 0,
          scanCount: 1,
          savedWorkCount: 0,
          createdAt: fb.Timestamp.now(),
          lastActiveAt: fb.Timestamp.now()
        };
        await fb.setDoc(statRef, initialDoc);
        cloudState.myStat = initialDoc;
      } else {
        var existing = snap.data();
        cloudState.myStat = existing;
        cloudState.selectedCity = existing.city || "İstanbul";
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  function attachAuthenticatedListeners(user) {
    if (!cloudState.db || !cloudState.fbMod || !user) return;
    var fb = cloudState.fbMod;

    // 1. Live Türkiye & Usage Statistics across authenticated users
    cloudState.unsubStats = fb.onSnapshot(
      fb.query(fb.collection(cloudState.db, "userStats"), fb.limit(500)),
      function (snap) {
        var list = [];
        snap.forEach(function (docSnap) {
          var data = docSnap.data();
          list.push(data);
          if (docSnap.id === user.uid) {
            cloudState.myStat = data;
            if (data.city) cloudState.selectedCity = data.city;
          }
        });
        cloudState.allUserStats = list;
        emitChange();
      },
      function (err) {
        handleFirestoreError(err, OperationType.LIST, "userStats");
      }
    );

    // 2. Personal Cloud Photo & Composition Memory (where ownerId == user.uid)
    cloudState.unsubMyWorks = fb.onSnapshot(
      fb.query(
        fb.collection(cloudState.db, "works"),
        fb.where("ownerId", "==", user.uid),
        fb.limit(50)
      ),
      function (snap) {
        var items = [];
        snap.forEach(function (d) {
          var obj = d.data();
          obj.id = d.id;
          items.push(obj);
        });
        items.sort(function (a, b) { return toMillis(b.createdAt) - toMillis(a.createdAt); });
        cloudState.myWorks = items;
        emitChange();
      },
      function (err) {
        handleFirestoreError(err, OperationType.LIST, "works");
      }
    );

    // 3. Community Public Showcase Works (where isPublic == true)
    cloudState.unsubPublicWorks = fb.onSnapshot(
      fb.query(
        fb.collection(cloudState.db, "works"),
        fb.where("isPublic", "==", true),
        fb.limit(30)
      ),
      function (snap) {
        var pub = [];
        snap.forEach(function (d) {
          var obj = d.data();
          obj.id = d.id;
          pub.push(obj);
        });
        pub.sort(function (a, b) { return toMillis(b.createdAt) - toMillis(a.createdAt); });
        cloudState.publicWorks = pub;
        emitChange();
      },
      function (err) {
        handleFirestoreError(err, OperationType.LIST, "works");
      }
    );
  }

  function showOpenInBrowserBanner(reasonText) {
    var banner = document.getElementById("externalSignInBanner");
    var link = document.getElementById("externalSignInLink");
    var msg = document.getElementById("externalSignInMsg");
    if (!banner || !link) return;
    var targetHref = window.location.href;
    if (window.location.hostname === "appassets.duyusense.local" && window.DUYU_LIVE_WEB_URL) {
      targetHref = window.DUYU_LIVE_WEB_URL;
    }
    link.href = targetHref;
    if (msg && reasonText) msg.textContent = reasonText;
    banner.hidden = false;
  }

  async function signInWithGoogle() {
    if (!cloudState.sdkReady || !cloudState.auth || !cloudState.fbMod) {
      showOpenInBrowserBanner("Bulut bağlantısı için internet erişimli tarayıcı penceresini açın.");
      throw new Error("Bulut giriş modülü şu anda çevrimdışı.");
    }

    if (window.self !== window.top) {
      showOpenInBrowserBanner("Gömülü önizleme çerçevesinde Google açılır penceresi kısıtlanabilir.");
    }

    try {
      var provider = new cloudState.fbMod.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      var cred = await cloudState.fbMod.signInWithPopup(cloudState.auth, provider);
      var banner = document.getElementById("externalSignInBanner");
      if (banner) banner.hidden = true;
      return cred.user;
    } catch (err) {
      var code = (err && err.code) ? String(err.code) : "";
      if (
        code === "auth/popup-blocked" ||
        code === "auth/popup-closed-by-user" ||
        code === "auth/cancelled-popup-request" ||
        code === "auth/unauthorized-domain"
      ) {
        showOpenInBrowserBanner("Google giriş penceresi açılamadı. Yeni sekmede açarak giriş yapabilirsiniz.");
      }
      throw err;
    }
  }

  async function signInWithApple() {
    if (!cloudState.sdkReady || !cloudState.auth || !cloudState.fbMod) {
      showOpenInBrowserBanner("Apple ile giriş için internet erişimli tarayıcı penceresini açın.");
      throw new Error("Bulut giriş modülü şu anda çevrimdışı.");
    }
    try {
      var provider = new cloudState.fbMod.OAuthProvider("apple.com");
      provider.addScope("email");
      provider.addScope("name");
      provider.setCustomParameters({ locale: "tr" });
      var cred = await cloudState.fbMod.signInWithPopup(cloudState.auth, provider);
      var banner = document.getElementById("externalSignInBanner");
      if (banner) banner.hidden = true;
      return cred.user;
    } catch (err) {
      var code = (err && err.code) ? String(err.code) : "";
      if (code === "auth/operation-not-allowed") {
        throw new Error("Apple ile Giriş Firebase Console üzerinde henüz etkinleştirilmedi.");
      }
      throw err;
    }
  }

  async function signOutUser() {
    if (!cloudState.auth || !cloudState.fbMod) return;
    cleanupSubscriptions();
    await cloudState.fbMod.signOut(cloudState.auth);
    cloudState.user = null;
    emitChange();
  }

  async function deleteMyAccountAndData() {
    if (!cloudState.auth || !cloudState.auth.currentUser || !cloudState.db || !cloudState.fbMod) {
      throw new Error("Silinecek aktif kullanıcı oturumu bulunamadı.");
    }
    var user = cloudState.auth.currentUser;
    var fb = cloudState.fbMod;

    // 1. Delete all user-owned works in Firestore
    var myWorksSnap = await fb.getDocs(
      fb.query(fb.collection(cloudState.db, "works"), fb.where("ownerId", "==", user.uid))
    );
    var deletions = [];
    myWorksSnap.forEach(function (docSnap) {
      deletions.push(fb.deleteDoc(fb.doc(cloudState.db, "works", docSnap.id)));
    });
    await Promise.all(deletions);

    // 2. Delete userStats telemetry document
    try {
      await fb.deleteDoc(fb.doc(cloudState.db, "userStats", user.uid));
    } catch (e) {}

    cleanupSubscriptions();

    // 3. Delete Firebase Auth account (reauthenticate if session is old)
    try {
      await fb.deleteUser(user);
    } catch (err) {
      if (err && err.code === "auth/requires-recent-login") {
        var isApple = user.providerData && user.providerData.some(function (p) { return p.providerId === "apple.com"; });
        var provider = isApple ? new fb.OAuthProvider("apple.com") : new fb.GoogleAuthProvider();
        await fb.reauthenticateWithPopup(user, provider);
        await fb.deleteUser(user);
      } else {
        throw err;
      }
    }

    cloudState.user = null;
    emitChange();
  }

  async function requireSignedInUser() {
    if (cloudState.auth && cloudState.auth.currentUser) {
      return cloudState.auth.currentUser;
    }
    return await signInWithGoogle();
  }

  async function updateMyCity(newCity) {
    cloudState.selectedCity = String(newCity || "İstanbul").slice(0, 48);
    emitChange();
    if (!cloudState.auth || !cloudState.auth.currentUser || !cloudState.db) return;
    var user = cloudState.auth.currentUser;
    var fb = cloudState.fbMod;
    var statRef = fb.doc(cloudState.db, "userStats", user.uid);
    var country = cloudState.selectedCity === "Yurt Dışı" ? "OTHER" : "TR";
    try {
      await ensureMyUserStatDoc(user);
      var cur = cloudState.myStat || {};
      var updated = {
        uid: user.uid,
        displayName: String(cur.displayName || user.displayName || "DUYU Kullanıcısı").slice(0, 80),
        countryCode: country,
        city: cloudState.selectedCity,
        playCount: Math.max(0, Number(cur.playCount) || 0),
        scanCount: Math.max(0, Number(cur.scanCount) || 0),
        savedWorkCount: Math.max(0, Number(cur.savedWorkCount) || 0),
        createdAt: cur.createdAt || fb.Timestamp.now(),
        lastActiveAt: fb.Timestamp.now()
      };
      await fb.setDoc(statRef, updated);
      cloudState.myStat = updated;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, "userStats/" + user.uid);
    }
  }

  async function recordUserActivity(kind) {
    if (!cloudState.auth || !cloudState.auth.currentUser || !cloudState.db || !cloudState.fbMod) return;
    var user = cloudState.auth.currentUser;
    var fb = cloudState.fbMod;
    var statRef = fb.doc(cloudState.db, "userStats", user.uid);
    try {
      if (!cloudState.myStat) {
        await ensureMyUserStatDoc(user);
      }
      var cur = cloudState.myStat;
      if (!cur) return;
      var nextPlays = Math.min(1000000, (Number(cur.playCount) || 0) + (kind === "play" ? 1 : 0));
      var nextScans = Math.min(1000000, (Number(cur.scanCount) || 0) + (kind === "scan" ? 1 : 0));
      var nextSaved = Math.min(100000, Math.max(0, (Number(cur.savedWorkCount) || 0) + (kind === "save" ? 1 : (kind === "delete" ? -1 : 0))));
      var payload = {
        uid: user.uid,
        displayName: String(cur.displayName || user.displayName || "DUYU Kullanıcısı").slice(0, 80),
        countryCode: cur.countryCode === "OTHER" ? "OTHER" : "TR",
        city: String(cur.city || cloudState.selectedCity || "İstanbul").slice(0, 48),
        playCount: nextPlays,
        scanCount: nextScans,
        savedWorkCount: nextSaved,
        createdAt: cur.createdAt,
        lastActiveAt: fb.Timestamp.now()
      };
      await fb.updateDoc(statRef, payload);
      cloudState.myStat = payload;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, "userStats/" + user.uid);
    }
  }

  async function saveWorkToCloud(workInput) {
    var user = await requireSignedInUser();
    if (!user || !cloudState.db || !cloudState.fbMod) {
      throw new Error("Google oturumu doğrulanamadı.");
    }
    await ensureMyUserStatDoc(user);
    var fb = cloudState.fbMod;
    var nowTs = fb.Timestamp.now();

    var docData = {
      ownerId: user.uid,
      ownerName: String(user.displayName || "DUYU Kullanıcısı").trim().slice(0, 80) || "DUYU Kullanıcısı",
      city: String((cloudState.myStat && cloudState.myStat.city) || cloudState.selectedCity || "İstanbul").slice(0, 48),
      category: String(workInput.category || "Günlük Çekim").slice(0, 32),
      title: String(workInput.title || "Günlük Anı").trim().slice(0, 100) || "Günlük Anı",
      caption: String(workInput.caption || "").trim().slice(0, 500),
      altText: String(workInput.altText || "Görsel renk ve parlaklık analizi.").trim().slice(0, 600) || "Görsel renk ve parlaklık analizi.",
      imageDataUrl: String(workInput.imageDataUrl || "").slice(0, 220000),
      viewMode: ["pixel", "neon", "palette", "gray", "original"].indexOf(workInput.viewMode) >= 0 ? workInput.viewMode : "pixel",
      gridSize: Math.min(40, Math.max(6, Math.round(Number(workInput.gridSize) || 18))),
      tempo: Math.min(180, Math.max(60, Math.round(Number(workInput.tempo) || 96))),
      scale: ["pentatonic", "major", "minor"].indexOf(workInput.scale) >= 0 ? workInput.scale : "pentatonic",
      instrument: ["piano", "violin", "ensemble", "flute", "guitar", "cello", "marimba", "sine", "triangle", "square", "sawtooth"].indexOf(workInput.instrument) >= 0 ? workInput.instrument : "piano",
      enhancedPhoto: Boolean(workInput.enhancedPhoto),
      dominantColorsSummary: String(workInput.dominantColorsSummary || "").slice(0, 240),
      entropyBits: Math.min(16, Math.max(0, Number(workInput.entropyBits) || 0)),
      isPublic: Boolean(workInput.isPublic),
      likedBy: [],
      likesCount: 0,
      createdAt: nowTs,
      updatedAt: nowTs
    };

    try {
      var colRef = fb.collection(cloudState.db, "works");
      var createdRef = await fb.addDoc(colRef, docData);
      await recordUserActivity("save");
      return createdRef.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, "works");
    }
  }

  async function deleteCloudWork(workId) {
    if (!cloudState.auth || !cloudState.auth.currentUser || !cloudState.db || !cloudState.fbMod) return;
    var fb = cloudState.fbMod;
    var path = "works/" + workId;
    try {
      await fb.deleteDoc(fb.doc(cloudState.db, "works", workId));
      await recordUserActivity("delete");
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }

  async function togglePublicWorkLike(workId) {
    var user = await requireSignedInUser();
    if (!user || !cloudState.db || !cloudState.fbMod) return;
    var fb = cloudState.fbMod;
    var workRef = fb.doc(cloudState.db, "works", workId);
    var path = "works/" + workId;
    try {
      var snap = await fb.getDoc(workRef);
      if (!snap.exists()) return;
      var data = snap.data();
      if (data.ownerId === user.uid) return; // Owners cannot self-like per peer-counter rule
      var currentLiked = Array.isArray(data.likedBy) ? data.likedBy.slice() : [];
      var idx = currentLiked.indexOf(user.uid);
      var nextLiked;
      var nextCount;
      if (idx >= 0) {
        nextLiked = currentLiked.filter(function (id) { return id !== user.uid; });
        nextCount = Math.max(0, (Number(data.likesCount) || 1) - 1);
      } else {
        if (currentLiked.length >= 500) return;
        nextLiked = currentLiked.concat([user.uid]);
        nextCount = (Number(data.likesCount) || 0) + 1;
      }
      await fb.updateDoc(workRef, {
        likedBy: nextLiked,
        likesCount: nextCount
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  }

  async function bootstrapFirebase() {
    try {
      var cfgResp = await fetch("./firebase-applet-config.json", { cache: "no-store" });
      if (!cfgResp.ok) throw new Error("Yapılandırma okunamadı");
      var firebaseConfig = await cfgResp.json();

      var appMod = await import("https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js");
      var authMod = await import("https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js");
      var fsMod = await import("https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js");

      cloudState.app = appMod.initializeApp(firebaseConfig);
      cloudState.auth = authMod.getAuth(cloudState.app);
      cloudState.db = fsMod.getFirestore(cloudState.app, firebaseConfig.firestoreDatabaseId);
      cloudState.fbMod = {
        GoogleAuthProvider: authMod.GoogleAuthProvider,
        OAuthProvider: authMod.OAuthProvider,
        signInWithPopup: authMod.signInWithPopup,
        reauthenticateWithPopup: authMod.reauthenticateWithPopup,
        deleteUser: authMod.deleteUser,
        signOut: authMod.signOut,
        onAuthStateChanged: authMod.onAuthStateChanged,
        collection: fsMod.collection,
        doc: fsMod.doc,
        getDoc: fsMod.getDoc,
        getDocs: fsMod.getDocs,
        setDoc: fsMod.setDoc,
        addDoc: fsMod.addDoc,
        updateDoc: fsMod.updateDoc,
        deleteDoc: fsMod.deleteDoc,
        query: fsMod.query,
        where: fsMod.where,
        limit: fsMod.limit,
        onSnapshot: fsMod.onSnapshot,
        Timestamp: fsMod.Timestamp
      };
      cloudState.sdkReady = true;

      authMod.onAuthStateChanged(cloudState.auth, async function (user) {
        cleanupSubscriptions();
        cloudState.user = user || null;
        emitChange();
        if (user) {
          await ensureMyUserStatDoc(user);
          attachAuthenticatedListeners(user);
        }
      });
    } catch (err) {
      cloudState.sdkReady = false;
      cloudState.sdkError = err instanceof Error ? err.message : String(err);
      emitChange();
    }
  }

  window.DuyuCloud = {
    TURKEY_CITIES: TURKEY_CITIES,
    onChange: function (fn) {
      cloudState.listeners.push(fn);
      fn(getPublicSnapshot());
    },
    getSnapshot: getPublicSnapshot,
    signInWithGoogle: signInWithGoogle,
    signInWithApple: signInWithApple,
    signOutUser: signOutUser,
    deleteMyAccountAndData: deleteMyAccountAndData,
    updateMyCity: updateMyCity,
    recordUserActivity: recordUserActivity,
    saveWorkToCloud: saveWorkToCloud,
    deleteCloudWork: deleteCloudWork,
    togglePublicWorkLike: togglePublicWorkLike
  };

  bootstrapFirebase();
})();
