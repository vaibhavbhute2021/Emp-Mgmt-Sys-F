import { Address } from "./address";

export interface User {
  _id?: string;                   // MongoDB automatically adds this
  fname: string;
  lname: string;
  employeeId?: string;
  email: string;
  password?: string;              // optional when sending back from server
  phone: string;
  isActive?: boolean;
  otp?: string;
  isVerified?: boolean;
  address?: Address;
  skills?: string[];
  roles?: string[];               // Array of ObjectId (string)
  departments?: string[];         // Array of ObjectId (string)
  profilePic?: string;
  createdAt?: string;             // If timestamps are enabled
  updatedAt?: string;
}
