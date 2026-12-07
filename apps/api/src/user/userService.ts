import { User } from './repositories/userModel.js';
import { userRepository } from './repositories/userRepository.js';
import { type ChangePasswordInput, type CreateUserInput, type LoginInput } from '@isac-chuab/financial-shared';
import { generateToken } from '../utils/token.js';
import EmailSender from '../lib/EmailSender.js';
import bcrypt from 'bcrypt';
import { DEMO_EMAIL, DEMO_PASSWORD } from '../config.js';
import { Bill } from '../billings/repositories/billModel.js';
import { billRepository } from '../billings/repositories/billRepository.js';
import { buildDemoBills } from '../demo/demoBills.js';

const DEMO_LOCKED_MESSAGE = 'The demo account password cannot be changed';

const isDemoEmail = (email: string) => email.toLowerCase() === DEMO_EMAIL.toLowerCase();

class UserService {
  public async createUser({ email, newPassword }: CreateUserInput) {
    const user = await userRepository.findByEmail(email);

    if (user) {
      throw new Error('User already exists');
    }

    const hashPass = await bcrypt.hash(newPassword, 10);

    const userObject = new User({
      email,
      password: hashPass,
    });

    const savedUser = await userRepository.save(userObject);

    const token = generateToken(savedUser.id, savedUser.email);

    return {
      success: true,
      message: 'User created successfully',
      user: { id: savedUser.id, email: savedUser.email },
      token,
    };
  }

  public async demoLogin() {
    const user = await this.findOrCreateDemoUser();

    await billRepository.deleteAllByUser(user.id);
    await billRepository.bulkInsert(buildDemoBills(user.id).map((bill) => new Bill(bill)));

    const token = generateToken(user.id, user.email);

    return { user: { id: user.id, email: user.email }, token };
  }

  public async login({ email, password }: LoginInput) {
    if (isDemoEmail(email) && password === DEMO_PASSWORD) {
      return this.demoLogin();
    }

    const user = await userRepository.findByEmail(email);

    if (!user) {
      throw new Error('User not found');
    }

    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      throw new Error('Invalid password');
    }

    const token = generateToken(user.id, user.email);

    return { user: { id: user.id, email: user.email }, token };
  }

  public async findById(email: string) {
    const user = await userRepository.findByEmail(email);

    if (!user) {
      throw new Error('User not found');
    }

    const token = generateToken(user.id, user.email);

    return { user: { id: user.id, email: user.email, isDemo: isDemoEmail(user.email) }, token };
  }

  public async changePassword(email: string, input: ChangePasswordInput) {
    if (isDemoEmail(email)) {
      throw new Error(DEMO_LOCKED_MESSAGE);
    }

    const user = await userRepository.findByEmail(email);

    if (!user) {
      throw new Error('User not found');
    }

    const isValid = await bcrypt.compare(input.currentPassword, user.password);

    if (!isValid) {
      throw new Error('Invalid password');
    }

    const hashNewPass = await bcrypt.hash(input.newPassword, 10);
    user.password = hashNewPass;

    await userRepository.save(user);

    const token = generateToken(user.id, user.email);

    return {
      success: true,
      message: 'Password changed successfully',
      user: { id: user.id, email: user.email },
      token,
    };
  }

  public async firstStepForgotPassword(email: string) {
    if (isDemoEmail(email)) {
      throw new Error(DEMO_LOCKED_MESSAGE);
    }

    const user = await userRepository.findByEmail(email);

    if (!user) {
      return { success: true, message: 'Recovery email sent' };
    }

    if (user.code && user.expiresAt && user.expiresAt > new Date()) {
      await EmailSender.sendRecoveryEmail({ to: email, code: user.code });
      return { success: true, message: 'Recovery email sent' };
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();

    user.code = code;
    user.expiresAt = new Date(Date.now() + 1000 * 60 * 30);

    await userRepository.save(user);

    await EmailSender.sendRecoveryEmail({ to: email, code });

    return { success: true, message: 'Recovery email sent' };
  }

  public async secondStepForgotPassword(email: string, code: string) {
    const user = await userRepository.validatePasswordResetCode(email, code);

    if (!user) {
      throw new Error('Invalid or expired code');
    }

    return { success: true };
  }

  public async thirdStepForgotPassword(email: string, newPassword: string) {
    if (isDemoEmail(email)) {
      throw new Error(DEMO_LOCKED_MESSAGE);
    }

    const user = await userRepository.findByEmail(email);

    if (!user) {
      return { success: false, message: 'User not found' };
    }

    const hashNewPass = await bcrypt.hash(newPassword, 10);

    user.password = hashNewPass;
    user.code = undefined;
    user.expiresAt = undefined;

    await userRepository.save(user);

    return { success: true, message: 'Password updated successfully' };
  }

  private async findOrCreateDemoUser() {
    const existingUser = await userRepository.findByEmail(DEMO_EMAIL);

    if (existingUser) {
      return existingUser;
    }

    const password = await bcrypt.hash(DEMO_PASSWORD, 10);

    return userRepository.save(new User({ email: DEMO_EMAIL, password }));
  }
}

export const userService = new UserService();
