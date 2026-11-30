import { shorts } from "../Controller/reels";
import { verify } from "../Midleware/auth";

router.get("/shorts", verify("user"), shorts);