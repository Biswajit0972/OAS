export interface AuthorizationDecisionPayload {
    client_id: string;
    redirect_uri: string;
    response_type: "code";
    scope: string;
    state: string;
    decision?: "approve" | "deny";
    client_secret?: string;
}