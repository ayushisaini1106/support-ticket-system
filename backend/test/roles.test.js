const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const test = require("node:test");
const authController = require("../src/controllers/auth.controller");
const { getDashboardStats } = require("../src/controllers/dashboard.controller");
const ticketController = require("../src/controllers/ticket.controller");
const { authorize } = require("../src/middlewares/auth.middleware");
const Ticket = require("../src/models/Ticket");
const User = require("../src/models/User");

const createResponse = () => ({
  statusCode: 200,
  body: null,
  status(statusCode) {
    this.statusCode = statusCode;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

const replaceMethod = (object, method, implementation) => {
  const original = object[method];
  object[method] = implementation;
  return () => {
    object[method] = original;
  };
};

test("public registration ignores requested role and creates USER", async () => {
  const restoreFindOne = replaceMethod(User, "findOne", async () => null);
  let created;
  const restoreCreate = replaceMethod(User, "create", async (account) => {
    created = { ...account, _id: "user-id" };
    return created;
  });
  const oldSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "test-jwt-secret";

  try {
    const response = createResponse();
    await authController.register(
      {
        body: {
          name: "Test User",
          email: "USER@example.com",
          password: "password123",
          role: "AGENT",
        },
      },
      response
    );

    assert.equal(response.statusCode, 201);
    assert.equal(created.role, "USER");
    assert.equal(response.body.data.user.role, "USER");
    assert.equal(jwt.verify(response.body.data.token, process.env.JWT_SECRET).id, "user-id");
  } finally {
    restoreFindOne();
    restoreCreate();
    if (oldSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = oldSecret;
  }
});

test("login returns the stored role and a valid JWT for USER and AGENT", async () => {
  const oldSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "test-jwt-secret";

  try {
    for (const role of ["USER", "AGENT"]) {
      const user = {
        _id: `${role.toLowerCase()}-id`,
        name: "Test Account",
        email: `${role.toLowerCase()}@example.com`,
        role,
        comparePassword: async (password) => password === "password123",
      };
      const restoreFindOne = replaceMethod(User, "findOne", () => ({
        select: async () => user,
      }));

      try {
        const response = createResponse();
        await authController.login(
          { body: { email: user.email, password: "password123" } },
          response
        );

        assert.equal(response.statusCode, 200);
        assert.equal(response.body.data.user.role, role);
        assert.equal(
          jwt.verify(response.body.data.token, process.env.JWT_SECRET).id,
          user._id
        );
      } finally {
        restoreFindOne();
      }
    }
  } finally {
    if (oldSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = oldSecret;
  }
});

test("agent provisioning promotes an existing user only with the private secret", async () => {
  const oldSecret = process.env.AGENT_CREATION_SECRET;
  process.env.AGENT_CREATION_SECRET = "private-test-secret-with-at-least-32-characters";
  const existingUser = {
    _id: "user-id",
    name: "Existing User",
    email: "user@example.com",
    role: "USER",
    save: async () => {},
  };
  const restoreFindOne = replaceMethod(User, "findOne", async () => existingUser);
  let created = false;
  const restoreCreate = replaceMethod(User, "create", async () => {
    created = true;
  });

  try {
    const response = createResponse();
    await authController.createAgent(
      {
        get: () => process.env.AGENT_CREATION_SECRET,
        body: { email: "USER@example.com" },
      },
      response
    );

    assert.equal(response.statusCode, 200);
    assert.equal(existingUser.role, "AGENT");
    assert.equal(response.body.data.user.role, "AGENT");
    assert.equal(created, false);
  } finally {
    restoreFindOne();
    restoreCreate();
    if (oldSecret === undefined) delete process.env.AGENT_CREATION_SECRET;
    else process.env.AGENT_CREATION_SECRET = oldSecret;
  }
});

test("agent provisioning creates a new AGENT in the existing user collection", async () => {
  const oldSecret = process.env.AGENT_CREATION_SECRET;
  process.env.AGENT_CREATION_SECRET = "private-test-secret-with-at-least-32-characters";
  const restoreFindOne = replaceMethod(User, "findOne", async () => null);
  let created;
  const restoreCreate = replaceMethod(User, "create", async (account) => {
    created = { ...account, _id: "agent-id" };
    return created;
  });

  try {
    const response = createResponse();
    await authController.createAgent(
      {
        get: () => process.env.AGENT_CREATION_SECRET,
        body: {
          name: "Support Agent",
          email: "AGENT@example.com",
          password: "password123",
        },
      },
      response
    );

    assert.equal(response.statusCode, 201);
    assert.equal(created.role, "AGENT");
    assert.equal(created.email, "agent@example.com");
    assert.equal(response.body.data.user.role, "AGENT");
  } finally {
    restoreFindOne();
    restoreCreate();
    if (oldSecret === undefined) delete process.env.AGENT_CREATION_SECRET;
    else process.env.AGENT_CREATION_SECRET = oldSecret;
  }
});

test("USER ticket lists remain owner-scoped and AGENT scopes filter assignments", async () => {
  let queryFilter;
  const query = {
    populate() {
      return this;
    },
    sort() {
      return this;
    },
    skip() {
      return this;
    },
    limit() {
      return Promise.resolve([]);
    },
  };
  const restoreFind = replaceMethod(Ticket, "find", (filter) => {
    queryFilter = filter;
    return query;
  });
  const restoreCount = replaceMethod(Ticket, "countDocuments", async () => 0);

  try {
    const userResponse = createResponse();
    await ticketController.getTickets(
      { user: { _id: "user-id", role: "USER" }, query: {} },
      userResponse
    );
    assert.deepEqual(queryFilter, { createdBy: "user-id" });

    await ticketController.getTickets(
      {
        user: { _id: "agent-id", role: "AGENT" },
        query: { scope: "assigned" },
      },
      createResponse()
    );
    assert.deepEqual(queryFilter, { assignedAgent: "agent-id" });

    const deniedResponse = createResponse();
    await ticketController.getTickets(
      {
        user: { _id: "user-id", role: "USER" },
        query: { scope: "all" },
      },
      deniedResponse
    );
    assert.equal(deniedResponse.statusCode, 403);
  } finally {
    restoreFind();
    restoreCount();
  }
});

test("agent dashboard counts assigned tickets and the unassigned open queue", async () => {
  const filters = [];
  const restoreCount = replaceMethod(Ticket, "countDocuments", async (filter) => {
    filters.push(filter);
    return filters.length;
  });

  try {
    const response = createResponse();
    await getDashboardStats(
      { user: { _id: "agent-id", role: "AGENT" } },
      response
    );

    assert.deepEqual(filters[0], { assignedAgent: "agent-id" });
    assert.deepEqual(filters[1], { assignedAgent: "agent-id", status: "OPEN" });
    assert.ok(
      filters.some(
        (filter) => filter.assignedAgent === null && filter.status === "OPEN"
      )
    );
    assert.equal(response.body.data.totalAssigned, 1);
    assert.equal(response.body.data.pending, 6);
  } finally {
    restoreCount();
  }
});

test("ticket creation records the authenticated USER as owner", async () => {
  let created;
  const restoreCreate = replaceMethod(Ticket, "create", async (fields) => {
    created = fields;
    return { ...fields, _id: "ticket-id" };
  });

  try {
    const response = createResponse();
    await ticketController.createTicket(
      {
        user: { _id: "user-id", role: "USER" },
        body: {
          title: "Cannot sign in",
          description: "Login fails after password reset",
          category: "Account",
          createdBy: "another-user-id",
          assignedAgent: "agent-id",
        },
      },
      response
    );

    assert.equal(response.statusCode, 201);
    assert.equal(created.createdBy, "user-id");
    assert.equal(created.assignedAgent, undefined);
    assert.equal(created.priority, "MEDIUM");
  } finally {
    restoreCreate();
  }
});

test("agent assignment only selects an account with the AGENT role", async () => {
  const agent = { _id: "0123456789abcdef01234567", name: "Support Agent" };
  let savedUpdate;
  const restoreUserFindOne = replaceMethod(User, "findOne", async (filter) => {
    assert.deepEqual(filter, { _id: agent._id, role: "AGENT" });
    return agent;
  });
  const ticket = { _id: "ticket-id" };
  const query = {
    populate() {
      return this;
    },
    then(resolve, reject) {
      return Promise.resolve(ticket).then(resolve, reject);
    },
  };
  const restoreFindByIdAndUpdate = replaceMethod(
    Ticket,
    "findByIdAndUpdate",
    (ticketId, update) => {
      assert.equal(ticketId, "ticket-id");
      savedUpdate = update;
      return query;
    }
  );

  try {
    const response = createResponse();
    await ticketController.assignTicket(
      {
        params: { id: "ticket-id" },
        body: { agentId: agent._id },
        user: { _id: "assigning-agent-id", role: "AGENT" },
      },
      response
    );

    assert.equal(response.statusCode, 200);
    assert.equal(savedUpdate.$set.assignedAgent, agent._id);
    assert.equal(savedUpdate.$push.activity.action, "ASSIGNED");
  } finally {
    restoreUserFindOne();
    restoreFindByIdAndUpdate();
  }
});

test("only AGENT role passes the assignment authorization middleware", () => {
  const middleware = authorize("AGENT");
  let userPassed = false;
  const userResponse = createResponse();
  middleware({ user: { role: "USER" } }, userResponse, () => {
    userPassed = true;
  });
  assert.equal(userResponse.statusCode, 403);
  assert.equal(userPassed, false);

  let agentPassed = false;
  middleware({ user: { role: "AGENT" } }, createResponse(), () => {
    agentPassed = true;
  });
  assert.equal(agentPassed, true);
});
