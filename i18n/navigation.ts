
import { createNavigation } from "next-intl/navigation";

import { routing } from "./routing";

// Create navigation helpers that automatically preserve the active locale.
export const {
    Link,
    redirect,
    usePathname,
    useRouter,
    getPathname,
} = createNavigation(routing);
