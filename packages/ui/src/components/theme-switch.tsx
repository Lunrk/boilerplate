import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "#/components/theme-provider.tsx";
import { ToggleGroup, ToggleGroupItem } from "#/components/toggle-group.tsx";

const OPTIONS = [
  { theme: "light", label: "Light", Icon: SunIcon },
  { theme: "dark", label: "Dark", Icon: MoonIcon },
  { theme: "system", label: "System", Icon: MonitorIcon },
] as const;

export function ThemeSwitch() {
  const { theme, setTheme } = useTheme();

  return (
    <ToggleGroup aria-label="Theme" size="sm" spacing={0.5} deselectable={false} value={[theme]}>
      {OPTIONS.map(({ theme: value, label, Icon }) => (
        <ToggleGroupItem
          key={value}
          value={value}
          aria-label={label}
          title={label}
          className="text-muted-foreground aria-pressed:text-foreground"
          onClick={() => setTheme(value)}
        >
          <Icon />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
