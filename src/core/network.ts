import type { NetworkPolicyRules } from "../types/policy";

export interface NetworkConfig {
  networkMode: string;
  dns?: string[];
}

export function buildNetworkConfig(policy: NetworkPolicyRules): NetworkConfig {
  if (policy.mode === "none") {
    return { networkMode: "none" };
  }

  if (policy.mode === "restricted") {
    return {
      networkMode: "bridge",
      dns: ["1.1.1.1", "8.8.8.8"]
    };
  }

  return { networkMode: "bridge" };
}
