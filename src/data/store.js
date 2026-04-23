const serviceTypes = [
  "Limpeza padrão",
  "Limpeza pesada",
  "Pós-obra leve",
  "Faxina de apartamento",
  "Organização de ambientes"
];

let sequence = 100;

const state = {
  clients: [
    {
      id: "cli-1",
      name: "Fernanda Alves",
      phone: "11987654321",
      address: "Rua Aurora, 155 - Centro, Suzano/SP",
      city: "Suzano",
      neighborhood: "Centro",
      blocked: false
    },
    {
      id: "cli-2",
      name: "Marina Costa",
      phone: "11981234567",
      address: "Rua das Palmeiras, 88 - Vila Urupes, Suzano/SP",
      city: "Suzano",
      neighborhood: "Vila Urupes",
      blocked: false
    }
  ],
  diaristas: [
    {
      id: "dia-1",
      name: "Ana Paula Souza",
      phone: "11990001111",
      city: "Suzano",
      neighborhoods: ["Centro", "Vila Amorim", "Jardim Imperador"],
      price: 180,
      photo:
        "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80",
      about:
        "Especialista em limpeza residencial com foco em capricho, organização e atendimento pontual.",
      approved: true,
      blocked: false,
      availability: [
        { date: "2026-04-25", period: "Manhã" },
        { date: "2026-04-26", period: "Tarde" }
      ]
    },
    {
      id: "dia-2",
      name: "Luciana Ferreira",
      phone: "11992223333",
      city: "Suzano",
      neighborhoods: ["Vila Figueira", "Parque Maria Helena", "Centro"],
      price: 220,
      photo:
        "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80",
      about:
        "Atua com faxina completa e organização de cozinhas, quartos e salas para famílias ocupadas.",
      approved: true,
      blocked: false,
      availability: [
        { date: "2026-04-27", period: "Dia todo" },
        { date: "2026-04-28", period: "Manhã" }
      ]
    },
    {
      id: "dia-3",
      name: "Patricia Santos",
      phone: "11994445555",
      city: "Suzano",
      neighborhoods: ["Palmeiras", "Miguel Badra", "Centro"],
      price: 160,
      photo:
        "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80",
      about:
        "Disponível para limpezas rápidas, manutenção semanal e atendimento com preço acessível.",
      approved: false,
      blocked: false,
      availability: [{ date: "2026-04-29", period: "Tarde" }]
    }
  ],
  admins: [
    {
      id: "adm-1",
      name: "Equipe Lux Diarista",
      phone: "11999990000",
      blocked: false
    }
  ],
  bookings: [
    {
      id: "srv-1",
      clientId: "cli-1",
      diaristaId: "dia-1",
      date: "2026-04-24",
      time: "08:00",
      serviceType: "Limpeza padrão",
      address: "Rua Aurora, 155 - Centro, Suzano/SP",
      notes: "Apartamento com 2 quartos. Dar atenção à cozinha.",
      status: "accepted",
      createdAt: "2026-04-20T10:00:00.000Z"
    },
    {
      id: "srv-2",
      clientId: "cli-2",
      diaristaId: "dia-2",
      date: "2026-04-21",
      time: "09:30",
      serviceType: "Limpeza pesada",
      address: "Rua das Palmeiras, 88 - Vila Urupes, Suzano/SP",
      notes: "Casa após reforma leve.",
      status: "completed",
      createdAt: "2026-04-17T14:00:00.000Z"
    }
  ],
  reviews: [
    {
      id: "rev-1",
      bookingId: "srv-2",
      clientId: "cli-2",
      diaristaId: "dia-2",
      rating: 5,
      comment: "Muito caprichosa e chegou no horário. Quero contratar de novo.",
      createdAt: "2026-04-22T12:00:00.000Z"
    }
  ]
};

function nextId(prefix) {
  sequence += 1;
  return `${prefix}-${sequence}`;
}

function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "");
}

function averageRating(diaristaId) {
  const diaristaReviews = state.reviews.filter(
    (review) => review.diaristaId === diaristaId
  );

  if (!diaristaReviews.length) {
    return 0;
  }

  const total = diaristaReviews.reduce((sum, review) => sum + review.rating, 0);
  return Number((total / diaristaReviews.length).toFixed(1));
}

function getCollection(role) {
  if (role === "client") {
    return state.clients;
  }

  if (role === "diarista") {
    return state.diaristas;
  }

  if (role === "admin") {
    return state.admins;
  }

  return [];
}

function getSessionUser(sessionUser) {
  if (!sessionUser) {
    return null;
  }

  const collection = getCollection(sessionUser.role);
  const found = collection.find((item) => item.id === sessionUser.id);

  if (!found) {
    return null;
  }

  return {
    ...found,
    role: sessionUser.role
  };
}

function findUserByPhoneAndRole(role, phone) {
  const collection = getCollection(role);
  const normalized = normalizePhone(phone);

  return (
    collection.find((item) => normalizePhone(item.phone) === normalized) || null
  );
}

function registerClient(payload) {
  const client = {
    id: nextId("cli"),
    name: payload.name,
    phone: normalizePhone(payload.phone),
    address: payload.address,
    city: payload.city || "Suzano",
    neighborhood: payload.neighborhood,
    blocked: false
  };

  state.clients.push(client);
  return client;
}

function registerDiarista(payload) {
  const diarista = {
    id: nextId("dia"),
    name: payload.name,
    phone: normalizePhone(payload.phone),
    city: payload.city || "Suzano",
    neighborhoods: String(payload.neighborhoods || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    price: Number(payload.price),
    photo:
      payload.photo ||
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80",
    about: payload.about,
    approved: false,
    blocked: false,
    availability: []
  };

  state.diaristas.push(diarista);
  return diarista;
}

function getApprovedDiaristas(filters = {}) {
  const city = String(filters.city || "").trim().toLowerCase();
  const neighborhood = String(filters.neighborhood || "")
    .trim()
    .toLowerCase();

  return state.diaristas
    .filter((diarista) => diarista.approved && !diarista.blocked)
    .filter((diarista) => {
      if (city && diarista.city.toLowerCase() !== city) {
        return false;
      }

      if (
        neighborhood &&
        !diarista.neighborhoods.some(
          (item) => item.toLowerCase() === neighborhood
        )
      ) {
        return false;
      }

      return true;
    })
    .map((diarista) => ({
      ...diarista,
      rating: averageRating(diarista.id),
      reviewsCount: state.reviews.filter(
        (review) => review.diaristaId === diarista.id
      ).length
    }));
}

function getDiaristaById(id) {
  const diarista = state.diaristas.find((item) => item.id === id);

  if (!diarista) {
    return null;
  }

  return {
    ...diarista,
    rating: averageRating(diarista.id),
    reviews: state.reviews
      .filter((review) => review.diaristaId === diarista.id)
      .map((review) => ({
        ...review,
        client: state.clients.find((client) => client.id === review.clientId)
      }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  };
}

function getBookingsByClient(clientId) {
  return state.bookings
    .filter((booking) => booking.clientId === clientId)
    .map((booking) => ({
      ...booking,
      diarista: state.diaristas.find((item) => item.id === booking.diaristaId),
      review: state.reviews.find((review) => review.bookingId === booking.id)
    }))
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

function getBookingsByDiarista(diaristaId) {
  return state.bookings
    .filter((booking) => booking.diaristaId === diaristaId)
    .map((booking) => ({
      ...booking,
      client: state.clients.find((item) => item.id === booking.clientId)
    }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));
}

function createBooking(payload) {
  const booking = {
    id: nextId("srv"),
    clientId: payload.clientId,
    diaristaId: payload.diaristaId,
    date: payload.date,
    time: payload.time,
    serviceType: payload.serviceType,
    address: payload.address,
    notes: payload.notes || "",
    status: "pending",
    createdAt: new Date().toISOString()
  };

  state.bookings.push(booking);
  return booking;
}

function addAvailability(diaristaId, payload) {
  const diarista = state.diaristas.find((item) => item.id === diaristaId);

  if (!diarista) {
    return null;
  }

  diarista.availability.unshift({
    date: payload.date,
    period: payload.period
  });

  return diarista;
}

function updateBookingStatus(bookingId, diaristaId, status) {
  const booking = state.bookings.find(
    (item) => item.id === bookingId && item.diaristaId === diaristaId
  );

  if (!booking) {
    return null;
  }

  booking.status = status;
  return booking;
}

function addReview(payload) {
  const booking = state.bookings.find(
    (item) =>
      item.id === payload.bookingId &&
      item.clientId === payload.clientId &&
      item.status === "completed"
  );

  if (!booking) {
    return null;
  }

  const existing = state.reviews.find(
    (review) => review.bookingId === payload.bookingId
  );

  if (existing) {
    return existing;
  }

  const review = {
    id: nextId("rev"),
    bookingId: booking.id,
    clientId: payload.clientId,
    diaristaId: booking.diaristaId,
    rating: Number(payload.rating),
    comment: payload.comment,
    createdAt: new Date().toISOString()
  };

  state.reviews.push(review);
  return review;
}

function setDiaristaApproval(id, action) {
  const diarista = state.diaristas.find((item) => item.id === id);

  if (!diarista) {
    return null;
  }

  diarista.approved = action === "approve";
  return diarista;
}

function toggleUserBlock(role, id) {
  const collection = getCollection(role);
  const user = collection.find((item) => item.id === id);

  if (!user) {
    return null;
  }

  user.blocked = !user.blocked;
  return user;
}

function getStats() {
  return {
    approvedDiaristas: state.diaristas.filter(
      (item) => item.approved && !item.blocked
    ).length,
    pendingDiaristas: state.diaristas.filter((item) => !item.approved).length,
    clients: state.clients.filter((item) => !item.blocked).length,
    bookings: state.bookings.length
  };
}

function getAdminSnapshot() {
  return {
    stats: getStats(),
    diaristas: state.diaristas.map((diarista) => ({
      ...diarista,
      rating: averageRating(diarista.id)
    })),
    clients: [...state.clients],
    admins: [...state.admins],
    bookings: state.bookings
      .map((booking) => ({
        ...booking,
        diarista: state.diaristas.find((item) => item.id === booking.diaristaId),
        client: state.clients.find((item) => item.id === booking.clientId)
      }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    reviews: state.reviews
      .map((review) => ({
        ...review,
        diarista: state.diaristas.find((item) => item.id === review.diaristaId),
        client: state.clients.find((item) => item.id === review.clientId)
      }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  };
}

module.exports = {
  serviceTypes,
  state,
  normalizePhone,
  getSessionUser,
  findUserByPhoneAndRole,
  registerClient,
  registerDiarista,
  getApprovedDiaristas,
  getDiaristaById,
  getBookingsByClient,
  getBookingsByDiarista,
  createBooking,
  addAvailability,
  updateBookingStatus,
  addReview,
  setDiaristaApproval,
  toggleUserBlock,
  getStats,
  getAdminSnapshot
};
