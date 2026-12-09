// Apple Photos' Library (iOS 26, Mobbin flow T07, first screen): the tab bar's search circle
// goes to ./search. The screen itself is described in ./photos.tsx.
import { Photos } from "./photos";

export default function ApplePhotosLibrary() {
  return <Photos view="library" />;
}
