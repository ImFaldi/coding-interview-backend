import { User } from "../domain/User";

export interface IUserRepository {
  /**
   * Membuat user baru.
   *
   * BEFORE:
   *   - Tidak ada penjelasan bahwa id & createdAt dibuat oleh repository.
   *
   * FIX:
   *   - Perjelas bahwa caller TIDAK boleh mengirim id/createdAt.
   */
  create(user: Omit<User, "id" | "createdAt">): Promise<User>;

  /**
   * Mengambil user berdasarkan ID.
   * (Tidak ada bug)
   */
  findById(id: string): Promise<User | null>;

  /**
   * Mengambil semua user.
   *
   * NOTE:
   * - Untuk aplikasi kecil masih aman.
   * - Untuk produksi biasanya perlu pagination.
   */
  findAll(): Promise<User[]>;
}
