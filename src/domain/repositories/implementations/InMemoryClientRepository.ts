import { ClientModel, ClientSpec } from "../../models";
import { IClientRepository } from "../IClientRepository";

const RAW_CLIENTS: ClientSpec[] = [
  {
    id: "CLT-001",
    name: "Alice Johnson",
    email: "alice.johnson@example.com",
    phone: "123-456-7890",
    address: "123 Maple Street",
    residenceCard: "Alice's Residence Card",
    driverLicense: "Alice's License",
    points: 120,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80",
  },
  {
    id: "CLT-002",
    name: "Bob Smith",
    email: "bob.smith@example.com",
    phone: "234-567-8901",
    address: "456 Oak Avenue",
    residenceCard: "Bob's Residence Card",
    driverLicense: "Bob's License",
    points: 150,
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=250&q=80",
  },
  {
    id: "CLT-003",
    name: "Charlie Davis",
    email: "charlie.davis@example.com",
    phone: "345-678-9012",
    address: "789 Pine Road",
    residenceCard: "Charlie's Residence Card",
    driverLicense: "Charlie's License",
    points: 200,
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80",
    selected: true,
  },
  {
    id: "CLT-004",
    name: "Diana White",
    email: "diana.white@example.com",
    phone: "456-789-0123",
    address: "101 Birch Lane",
    residenceCard: "Diana's Residence Card",
    driverLicense: "Diana's License",
    points: 180,
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80",
    selected: true,
  },
  {
    id: "CLT-005",
    name: "Edward Green",
    email: "edward.green@example.com",
    phone: "567-890-1234",
    address: "202 Cedar Street",
    residenceCard: "Edward's Residence Card",
    driverLicense: "Edward's License",
    points: 140,
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=250&q=80",
  },
  {
    id: "CLT-006",
    name: "Fiona Brown",
    email: "fiona.brown@example.com",
    phone: "678-901-2345",
    address: "303 Elm Avenue",
    residenceCard: "Fiona's Residence Card",
    driverLicense: "Fiona's License",
    points: 160,
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=250&q=80",
  },
  {
    id: "CLT-007",
    name: "George Clark",
    email: "george.clark@example.com",
    phone: "789-012-3456",
    address: "404 Spruce Road",
    residenceCard: "George's Residence Card",
    driverLicense: "George's License",
    points: 110,
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=250&q=80",
  },
  {
    id: "CLT-008",
    name: "Helen Martinez",
    email: "helen.martinez@example.com",
    phone: "890-123-4567",
    address: "505 Willow Lane",
    residenceCard: "Helen's Residence Card",
    driverLicense: "Helen's License",
    points: 170,
    avatar: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=250&q=80",
  },
  {
    id: "CLT-009",
    name: "Ivan Rodriguez",
    email: "ivan.rodriguez@example.com",
    phone: "901-234-5678",
    address: "606 Walnut Street",
    residenceCard: "Ivan's Residence Card",
    driverLicense: "Ivan's License",
    points: 130,
    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=250&q=80",
  },
  {
    id: "CLT-010",
    name: "Jane Wilson",
    email: "jane.wilson@example.com",
    phone: "012-345-6789",
    address: "707 Ash Avenue",
    residenceCard: "Jane's Residence Card",
    driverLicense: "Jane's License",
    points: 190,
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=250&q=80",
  },
  {
    id: "CLT-011",
    name: "Kyle Thompson",
    email: "kyle.thompson@example.com",
    phone: "123-456-7891",
    address: "808 Cherry Road",
    residenceCard: "Kyle's Residence Card",
    driverLicense: "Kyle's License",
    points: 175,
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=250&q=80",
  },
  {
    id: "CLT-012",
    name: "Laura King",
    email: "laura.king@example.com",
    phone: "234-567-8902",
    address: "909 Chestnut Lane",
    residenceCard: "Laura's Residence Card",
    driverLicense: "Laura's License",
    points: 155,
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=250&q=80",
  },
];

export class InMemoryClientRepository implements IClientRepository {
  private readonly clients: ClientModel[];

  constructor() {
    this.clients = RAW_CLIENTS.map((c) => new ClientModel(c));
  }

  public findAll(): ClientModel[] {
    return [...this.clients];
  }

  public findById(id: string): ClientModel | undefined {
    return this.clients.find((c) => c.id === id);
  }

  public search(query: string): ClientModel[] {
    if (!query) return [...this.clients];
    return this.clients.filter((c) => c.matchesQuery(query));
  }
}
