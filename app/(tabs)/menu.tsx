import { ScreenContainer, ScreenHeader } from "../../src/design-system/components";
import { NavigationDirectory } from "../../src/navigation/NavigationDirectory";

export default function MenuScreen() {
  return (
    <ScreenContainer>
      <ScreenHeader
        title="Menu"
        subtitle="Every original destination stays reachable. Search covers destination names only."
      />
      <NavigationDirectory />
    </ScreenContainer>
  );
}
