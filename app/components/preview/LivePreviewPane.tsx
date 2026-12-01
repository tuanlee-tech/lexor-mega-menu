import { useEffect, useRef, useState } from "react";
import {
  Badge,
  BlockStack,
  Button,
  Card,
  Collapsible,
  InlineStack,
  Select,
  Text,
} from "@shopify/polaris";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  ExternalIcon,
} from "@shopify/polaris-icons";
import type { MenuPreset, ShopifyThemeSummary } from "../../types/menu";
import { useI18n } from "../../lib/i18n";
import { RealStorefrontPreview } from "./RealStorefrontPreview";

interface LivePreviewPaneProps {
  preset: MenuPreset;
  activeTabId: string | null;
  themes: ShopifyThemeSummary[];
  storefrontUrl: string;
  saveVersion: number;
}

export function LivePreviewPane({
  preset,
  activeTabId,
  themes,
  storefrontUrl,
  saveVersion,
}: LivePreviewPaneProps) {
  const { t } = useI18n();

  const defaultThemeId =
    preset.assignedThemeIds?.[0] ||
    themes.find((th) => th.role === "MAIN")?.numericId ||
    themes[0]?.numericId ||
    "";

  const [selectedThemeId, setSelectedThemeId] = useState<string>(defaultThemeId);
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);
  const hasUserToggledRef = useRef<boolean>(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const sync = (isMobile: boolean) => {
      if (!hasUserToggledRef.current) {
        setPreviewOpen(!isMobile);
      }
    };
    sync(mq.matches);
    const onChange = (e: MediaQueryListEvent) => sync(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const handleTogglePreview = () => {
    hasUserToggledRef.current = true;
    setPreviewOpen((open) => !open);
  };

  const currentThemeId = selectedThemeId || defaultThemeId;
  const currentTheme = themes.find((th) => th.numericId === currentThemeId);
  const currentThemeLabel = currentTheme ? currentTheme.name : "";
  const isCurrentThemeAssigned = Boolean(
    currentThemeId && preset.assignedThemeIds?.includes(currentThemeId)
  );

  const externalPreviewUrl = currentThemeId
    ? `${storefrontUrl.replace(/\/$/, "")}/?preview_theme_id=${encodeURIComponent(currentThemeId)}`
    : storefrontUrl;

  return (
    <Card>
      <BlockStack gap="300">
        <InlineStack align="space-between" blockAlign="center" gap="200" wrap>
          <BlockStack gap="050">
            <InlineStack gap="200" blockAlign="center">
              <Text variant="headingMd" as="h2">
                {t("previewTitle")}
              </Text>
              {isCurrentThemeAssigned && (
                <Badge tone="success">{t("previewAssignedBadge")}</Badge>
              )}
            </InlineStack>
            <Text variant="bodySm" tone="subdued" as="p">
              {previewOpen ? t("previewSubtitle") : t("previewCollapsedHint")}
            </Text>
          </BlockStack>

          <InlineStack gap="200" wrap>
            <Button
              size="slim"
              icon={previewOpen ? ChevronUpIcon : ChevronDownIcon}
              onClick={handleTogglePreview}
              ariaExpanded={previewOpen}
              ariaControls="lmm-live-preview-collapsible"
            >
              {previewOpen ? t("previewCollapse") : t("previewExpand")}
            </Button>
            {previewOpen && (
              <Button
                size="slim"
                url={externalPreviewUrl}
                external
                icon={ExternalIcon}
              >
                {t("previewOpenExternal")}
              </Button>
            )}
          </InlineStack>
        </InlineStack>

        <Collapsible
          open={previewOpen}
          id="lmm-live-preview-collapsible"
          transition={{ duration: "200ms", timingFunction: "ease-in-out" }}
        >
          {previewOpen && (
            <BlockStack gap="300">
              {themes.length > 0 && (
                <Select
                  label={t("previewThemeSelect")}
                  labelInline
                  options={themes.map((th) => {
                    const roleLabel =
                      th.role === "MAIN" ? t("themeRoleLive") : t("themeRoleDraft");
                    const assignedMark = preset.assignedThemeIds?.includes(th.numericId)
                      ? ` ★ ${t("previewAssignedBadge")}`
                      : "";
                    return {
                      label: `${th.name} [${roleLabel}]${assignedMark}`,
                      value: th.numericId,
                    };
                  })}
                  value={currentThemeId}
                  onChange={setSelectedThemeId}
                />
              )}

              <RealStorefrontPreview
                preset={preset}
                activeTabId={activeTabId}
                themeNumericId={currentThemeId}
                themeLabel={currentThemeLabel}
                storefrontUrl={storefrontUrl}
                saveVersion={saveVersion}
              />
            </BlockStack>
          )}
        </Collapsible>
      </BlockStack>
    </Card>
  );
}
