export interface CustomerProfile {
  customerId: string;
  username: string;
  familyName: string;
  givenName: string;
  email: string;
  phoneNumber: string;
  customerSegment?: string | null;
}
