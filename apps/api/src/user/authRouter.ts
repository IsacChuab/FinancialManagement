import { TRPCError } from '@trpc/server';
import { procedure, publicProcedure, router } from '../trpc/index.js';
import { userService } from './userService.js';
import {
  changePasswordValidator,
  createUserValidator,
  firstStepForgotPasswordValidator,
  loginValidator,
  secondStepForgotPasswordValidator,
  thirdStepForgotPasswordValidator,
} from '@isac-chuab/financial-shared';

export const authRouter = router({
  login: publicProcedure.input(loginValidator).mutation(async ({ input, ctx }) => {
    const userLogged = await userService.login(input);

    ctx.res.cookie('token', userLogged.token, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return userLogged;
  }),

  demoLogin: publicProcedure.mutation(async ({ ctx }) => {
    const demoUser = await userService.demoLogin();

    ctx.res.cookie('token', demoUser.token, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return demoUser;
  }),

  createUser: publicProcedure.input(createUserValidator).mutation(async ({ input, ctx }) => {
    const userCreated = await userService.createUser(input);

    ctx.res.cookie('token', userCreated.token, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return userCreated;
  }),

  firstStepForgotPassword: publicProcedure
    .input(firstStepForgotPasswordValidator)
    .mutation(async ({ input }) => {
      const user = await userService.firstStepForgotPassword(input.email);

      return user;
    }),

  secondStepForgotPassword: publicProcedure
    .input(secondStepForgotPasswordValidator)
    .mutation(async ({ input }) => {
      return await userService.secondStepForgotPassword(input.email, input.code);
    }),

  thirdStepForgotPassword: publicProcedure
    .input(thirdStepForgotPasswordValidator)
    .mutation(async ({ input }) => {
      return await userService.thirdStepForgotPassword(input.email, input.newPassword);
    }),

  me: procedure.query(async ({ ctx }) => {
    if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });

    return userService.findById(ctx.user.email);
  }),

  changePassword: procedure.input(changePasswordValidator).mutation(async ({ input, ctx }) => {
    if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });

    return userService.changePassword(ctx.user.email, input);
  }),

  logout: procedure.mutation(async ({ ctx }) => {
    ctx.res.cookie('token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
    });
  }),
});
