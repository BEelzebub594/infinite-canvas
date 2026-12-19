export const modelChannelProtocols = [
    { value: "openai", label: "OpenAI", baseUrl: "https://api.openai.com" },
    { value: "gemini", label: "Gemini", baseUrl: "https://generativelanguage.googleapis.com" },
    { value: "grok2api", label: "Grok2API", baseUrl: "" },
    { value: "minimax", label: "MiniMax", baseUrl: "https://metaso.cn/api/minimax" },
    { value: "ucloud", label: "UCloud", baseUrl: "https://cp.compshare.cn" },
    { value: "apimart", label: "APIMart", baseUrl: "https://api.apimart.ai", directRequestPlan: true },
    { value: "88api", label: "88API", baseUrl: "https://88api.net" },
    { value: "tokendance", label: "TokenDance", baseUrl: "https://tokendance.space/gateway", directRequestPlan: true },
    { value: "runninghub", label: "RunningHub", baseUrl: "https://www.runninghub.cn" },
    { value: "comfyui", label: "ComfyUI", baseUrl: "" },
    { value: "autodl", label: "AutoDL", baseUrl: "https://autodl.art", directRequestPlan: true },
    { value: "ark", label: "火山方舟", baseUrl: "https://ark.cn-beijing.volces.com/api/v3", directRequestPlan: true },
    { value: "kie", label: "KIE", baseUrl: "https://api.kie.ai/api", directRequestPlan: true },
    { value: "mimo", label: "MiMo", baseUrl: "https://api.xiaomimimo.com" },
] as const;

export type ModelChannelProtocol = (typeof modelChannelProtocols)[number]["value"];
export type DirectAIProvider = Extract<(typeof modelChannelProtocols)[number], { directRequestPlan: true }>["value"];
export const modelChannelProtocolOptions = modelChannelProtocols.map(({ value, label }) => ({ label, value }));
export const modelChannelDefaultBaseUrls = Object.fromEntries(modelChannelProtocols.map(({ value, baseUrl }) => [value, baseUrl])) as Record<ModelChannelProtocol, string>;

export const miniMaxImageModels: readonly string[] = ["MiniMax-H3-Image", "MiniMax-H3-Image-Highspeed"];

export function isMiniMaxOfficialBaseUrl(baseUrl = "") {
    try {
        const url = new URL(baseUrl);
        return url.protocol === "https:" && (url.hostname === "api.minimax.cn" || url.hostname === "api.minimax.io");
    } catch {
        return false;
    }
}

export const tokenDanceAppUrl = "https://infinite-canvas";

export function modelChannelAttributionHeaders(protocol: string) {
    return protocol === "tokendance" ? { "X-App-URL": tokenDanceAppUrl } : {};
}

const directRequestProviders: ReadonlySet<string> = new Set(modelChannelProtocols.flatMap((protocol) => "directRequestPlan" in protocol && protocol.directRequestPlan === true ? [protocol.value] : []));

export function directAIProviderForProtocol(protocol: string): DirectAIProvider | null {
    return directRequestProviders.has(protocol) ? protocol as DirectAIProvider : null;
}

export function isWorkflowProtocol(protocol: string): protocol is "runninghub" | "comfyui" {
    return protocol === "runninghub" || protocol === "comfyui";
}

export type ProtocolFilterKey = "all" | "recommended" | "general" | "workflow";

export type PresetChannelCard = {
    id: string;
    name: string;
    protocol: ModelChannelProtocol;
    baseUrl: string;
    icon?: string;
    invertInDark?: boolean;
    description?: string;
    category: Exclude<ProtocolFilterKey, "all">;
};

export const presetChannelCards: PresetChannelCard[] = [
    { id: "openai", name: "OpenAI", protocol: "openai", baseUrl: "https://api.openai.com", icon: "/icons/openai.svg", invertInDark: true, category: "general" },
    { id: "gemini", name: "Gemini", protocol: "gemini", baseUrl: "https://generativelanguage.googleapis.com", icon: "/icons/gemini.svg", category: "general" },
    { id: "grok2api", name: "Grok2API", protocol: "grok2api", baseUrl: "", icon: "/icons/grok.svg", invertInDark: true, category: "general" },
    { id: "minimax", name: "MiniMax", protocol: "minimax", baseUrl: "https://api.minimax.cn", icon: "/icons/minimax.svg", category: "recommended" },
    { id: "ark", name: "火山方舟", protocol: "ark", baseUrl: "https://ark.cn-beijing.volces.com/api/v3", icon: "/icons/doubao.svg", category: "recommended" },
    { id: "mimo", name: "MiMo", protocol: "mimo", baseUrl: "https://api.xiaomimimo.com", icon: "/icons/xiaomi.svg", invertInDark: true, category: "recommended" },
    { id: "tokendance", name: "TokenDance", protocol: "tokendance", baseUrl: "https://tokendance.space/gateway", category: "recommended" },
    { id: "apimart", name: "APIMart", protocol: "apimart", baseUrl: "https://api.apimart.ai", category: "recommended" },
    { id: "autodl", name: "AutoDL", protocol: "autodl", baseUrl: "https://autodl.art", category: "recommended" },
    { id: "runninghub", name: "RunningHub", protocol: "runninghub", baseUrl: "https://www.runninghub.cn", category: "workflow" },
    { id: "comfyui", name: "ComfyUI", protocol: "comfyui", baseUrl: "", category: "workflow" },
    { id: "kie", name: "KIE", protocol: "kie", baseUrl: "https://api.kie.ai/api", category: "recommended" },
];

export const protocolFilterOptions: Array<{ key: ProtocolFilterKey; label: string }> = [
    { key: "all", label: "全部" },
    { key: "recommended", label: "快捷接入" },
    { key: "general", label: "通用协议" },
    { key: "workflow", label: "工作流" },
];

export function protocolHostLabel(baseUrl: string, workflow: boolean) {
    if (!baseUrl) return workflow ? "本地 / 自定义工作流服务" : "自定义服务地址";
    try {
        return new URL(baseUrl).host;
    } catch {
        return baseUrl;
    }
}
