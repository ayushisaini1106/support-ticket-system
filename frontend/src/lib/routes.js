export const getRolePrefix = (role) => (role === "AGENT" ? "/agent" : "/user");

export const getDashboardPath = (role) => `${getRolePrefix(role)}/dashboard`;

export const getTicketsPath = (role) => `${getRolePrefix(role)}/tickets`;

export const getNewTicketPath = (role) => `${getRolePrefix(role)}/tickets/new`;

export const getTicketDetailPath = (role, id) =>
  `${getRolePrefix(role)}/tickets/${id}`;

export const getAgentsPath = () => "/agent/agents";

export const getLoginPath = (role) =>
  role === "AGENT" ? "/agent/login" : "/user/login";
