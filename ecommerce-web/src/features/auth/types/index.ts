export interface TokenResponse {
  access_token: string;
  id_token?: string;
  refresh_token?: string;
  token_type: string;
  expires_in: number;
  scope?: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  givenName: string;
  familyName: string;
  locale?: string;
}

export interface PkceFlowState {
  state: string;
  verifier: string;
  returnTo: string;
}
