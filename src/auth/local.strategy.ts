import { Strategy } from "passport-local"; 
import { AuthService } from "./auth.service.js";
import { PassportStrategy } from "@nestjs/passport";
import { Injectable } from "@nestjs/common/decorators/core/index.js";
import { UnauthorizedException } from "@nestjs/common/exceptions/index.js";

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {

    constructor(
        private authService: AuthService
    ) {
        super();
    }

    async validate(username: string, password: string): Promise<any> {
        const user: any = await this.authService.validateUser(+username, password);
        if (!user) {
            throw new UnauthorizedException();
        }
        return user;
    }
}
