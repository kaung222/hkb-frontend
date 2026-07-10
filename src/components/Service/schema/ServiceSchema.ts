import { z } from "zod";

export const AddServiceSchema = z.object({
  branchId: z.string().optional(),
  username: z.string().optional(),
  name: z.string().optional(),
  code: z.string().optional(),
  imeiNumber: z.string().optional(),
  brand: z.string().optional(),
  model: z.string().optional(),
  phone: z.string().optional(),
  color: z.string().optional(),
  warranty: z.string().optional(),
  error: z.string().optional(),
  dueDate: z.string().optional(),
  remark: z.string().optional(),
  supplier: z.string().optional(),
  retrievedDate: z.any().optional(),
  purchasedDate: z.any().optional(),
  price: z
    .preprocess((val) => {
      // Convert input to a number if it's a string
      if (typeof val === "string") return parseFloat(val);
      return val;
    }, z.number())
    .optional(),
  technician: z.string().optional(),
  status: z
    .enum(["retrieved", "pending", "completed", "in_progress", "cancelled"])
    .optional(), // Update with possible statuses
  expense: z.number().optional(),
  condition: z.enum(["fixable", "unfixable", "cancelled"]), // enum fixable, unfixable, cancelled
  paidAmount: z
    .preprocess((val) => {
      // Convert input to a number if it's a string
      if (typeof val === "string") return parseFloat(val);
      return val;
    }, z.number())
    .optional(),
  discount: z
    .preprocess((val) => {
      // Convert input to a number if it's a string
      if (typeof val === "string") return parseFloat(val);
      return val;
    }, z.number())
    .optional(),
  // serviceRetrun: z.string().optional(),
  leftToPay: z.string().optional(),
  items: z
    .array(
      z.object({
        name: z.string(),
        price: z
          .preprocess((val) => {
            if (typeof val === "string") return parseFloat(val);
            return val;
          }, z.number())
          .default(0),
      }),
    )
    .optional(),
  isRetrieved: z.string().optional(),
  createdAt: z.any().optional(),
  customerId: z.number().optional(),
  points: z
    .preprocess((val) => {
      if (typeof val === "string") return parseFloat(val);
      return val;
    }, z.number())
    .optional(),
});

export type AddServiceValuesType = z.infer<typeof AddServiceSchema>;

// export type AddServicePayloadType = Omit<
//   AddServiceValuesType,
//   "serviceReturn"
// > & {
//   serviceReturn: boolean | string;
// };
