const path = require("path");
const express = require("express");
const session = require("express-session");
const store = require("./data/store");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "..", "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "..", "public")));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "lux-diarista-mvp",
    resave: false,
    saveUninitialized: false
  })
);

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(Number(value || 0));
}

function formatDate(value) {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short"
  }).format(new Date(`${value}T00:00:00`));
}

function formatDateTime(value) {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(new Date(value));
}

function getStatusMeta(status) {
  const map = {
    pending: { label: "Pendente", tone: "warning" },
    accepted: { label: "Aceito", tone: "success" },
    rejected: { label: "Recusado", tone: "danger" },
    completed: { label: "Concluído", tone: "info" }
  };

  return map[status] || { label: status, tone: "neutral" };
}

function setFlash(req, type, message) {
  req.session.flash = { type, message };
}

function requireRole(role) {
  return (req, res, next) => {
    const user = store.getSessionUser(req.session.user);

    if (!user || user.role !== role) {
      setFlash(req, "error", "Faça login para continuar.");
      return res.redirect("/login");
    }

    if (user.blocked) {
      req.session.destroy(() => {});
      return res.redirect("/login");
    }

    req.currentUser = user;
    return next();
  };
}

app.use((req, res, next) => {
  res.locals.currentUser = store.getSessionUser(req.session.user);
  res.locals.flash = req.session.flash || null;
  res.locals.formatCurrency = formatCurrency;
  res.locals.formatDate = formatDate;
  res.locals.formatDateTime = formatDateTime;
  res.locals.getStatusMeta = getStatusMeta;
  res.locals.serviceTypes = store.serviceTypes;
  res.locals.currentPath = req.path;
  delete req.session.flash;
  next();
});

app.get("/", (req, res) => {
  res.render("home", {
    pageTitle: "Lux Diarista",
    stats: store.getStats(),
    featuredDiaristas: store.getApprovedDiaristas({ city: "Suzano" }).slice(0, 3)
  });
});

app.get("/login", (req, res) => {
  res.render("login", {
    pageTitle: "Login",
    demoUsers: {
      client: "11987654321",
      diarista: "11990001111",
      admin: "11999990000"
    }
  });
});

app.post("/login", (req, res) => {
  const { role, phone } = req.body;
  const user = store.findUserByPhoneAndRole(role, phone);

  if (!user) {
    setFlash(req, "error", "Usuário não encontrado. Confira o telefone informado.");
    return res.redirect("/login");
  }

  if (user.blocked) {
    setFlash(req, "error", "Este usuário está bloqueado no momento.");
    return res.redirect("/login");
  }

  req.session.user = {
    id: user.id,
    role
  };

  if (role === "client") {
    return res.redirect("/cliente/dashboard");
  }

  if (role === "diarista") {
    return res.redirect("/diarista/dashboard");
  }

  return res.redirect("/admin/dashboard");
});

app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});

app.get("/cadastro/cliente", (req, res) => {
  res.render("cadastro-cliente", {
    pageTitle: "Cadastro de cliente"
  });
});

app.post("/cadastro/cliente", (req, res) => {
  const client = store.registerClient(req.body);
  req.session.user = { id: client.id, role: "client" };
  setFlash(req, "success", "Cadastro realizado com sucesso. Agora você já pode agendar.");
  res.redirect("/cliente/dashboard");
});

app.get("/cadastro/diarista", (req, res) => {
  res.render("cadastro-diarista", {
    pageTitle: "Cadastro de diarista"
  });
});

app.post("/cadastro/diarista", (req, res) => {
  const diarista = store.registerDiarista(req.body);
  req.session.user = { id: diarista.id, role: "diarista" };
  setFlash(
    req,
    "warning",
    "Cadastro recebido. Seu perfil ficará disponível após aprovação no painel administrativo."
  );
  res.redirect("/diarista/dashboard");
});

app.get("/cliente/dashboard", requireRole("client"), (req, res) => {
  const filters = {
    city: req.query.city || "Suzano",
    neighborhood: req.query.neighborhood || ""
  };

  res.render("cliente-dashboard", {
    pageTitle: "Área do cliente",
    filters,
    diaristas: store.getApprovedDiaristas(filters),
    bookings: store.getBookingsByClient(req.currentUser.id)
  });
});

app.get("/cliente/diarista/:id", requireRole("client"), (req, res) => {
  const diarista = store.getDiaristaById(req.params.id);

  if (!diarista || !diarista.approved || diarista.blocked) {
    setFlash(req, "error", "Diarista não encontrada.");
    return res.redirect("/cliente/dashboard");
  }

  return res.render("cliente-diarista", {
    pageTitle: diarista.name,
    diarista
  });
});

app.post("/cliente/agendamentos", requireRole("client"), (req, res) => {
  store.createBooking({
    ...req.body,
    clientId: req.currentUser.id
  });

  setFlash(req, "success", "Pedido enviado para a diarista com sucesso.");
  res.redirect("/cliente/dashboard");
});

app.post("/cliente/avaliacoes", requireRole("client"), (req, res) => {
  const review = store.addReview({
    bookingId: req.body.bookingId,
    clientId: req.currentUser.id,
    rating: req.body.rating,
    comment: req.body.comment
  });

  if (!review) {
    setFlash(
      req,
      "error",
      "Não foi possível registrar a avaliação. Verifique se o serviço já foi concluído."
    );
  } else {
    setFlash(req, "success", "Avaliação registrada com sucesso.");
  }

  res.redirect("/cliente/dashboard");
});

app.get("/diarista/dashboard", requireRole("diarista"), (req, res) => {
  const diarista = store.getDiaristaById(req.currentUser.id);

  res.render("diarista-dashboard", {
    pageTitle: "Área da diarista",
    diarista,
    bookings: store.getBookingsByDiarista(req.currentUser.id)
  });
});

app.post("/diarista/disponibilidade", requireRole("diarista"), (req, res) => {
  store.addAvailability(req.currentUser.id, req.body);
  setFlash(req, "success", "Disponibilidade atualizada.");
  res.redirect("/diarista/dashboard");
});

app.post(
  "/diarista/pedidos/:id/status",
  requireRole("diarista"),
  (req, res) => {
    store.updateBookingStatus(req.params.id, req.currentUser.id, req.body.status);
    setFlash(req, "success", "Status do serviço atualizado.");
    res.redirect("/diarista/dashboard");
  }
);

app.get("/admin/dashboard", requireRole("admin"), (req, res) => {
  res.render("admin-dashboard", {
    pageTitle: "Painel administrativo",
    snapshot: store.getAdminSnapshot()
  });
});

app.post("/admin/diaristas/:id/aprovacao", requireRole("admin"), (req, res) => {
  store.setDiaristaApproval(req.params.id, req.body.action);
  setFlash(req, "success", "Status da diarista atualizado.");
  res.redirect("/admin/dashboard");
});

app.post(
  "/admin/usuarios/:role/:id/bloqueio",
  requireRole("admin"),
  (req, res) => {
    store.toggleUserBlock(req.params.role, req.params.id);
    setFlash(req, "success", "Status do usuário atualizado.");
    res.redirect("/admin/dashboard");
  }
);

module.exports = app;
