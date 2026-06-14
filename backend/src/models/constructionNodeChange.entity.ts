import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ConstructionNode } from './constructionNode.entity';

@Entity('construction_node_changes')
export class ConstructionNodeChange {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  nodeId: string;

  @ManyToOne(() => ConstructionNode, { onDelete: 'CASCADE' })
  node: ConstructionNode;

  @Column({ type: 'date' })
  oldPlannedStartDate: string;

  @Column({ type: 'date' })
  oldPlannedEndDate: string;

  @Column({ type: 'date' })
  newPlannedStartDate: string;

  @Column({ type: 'date' })
  newPlannedEndDate: string;

  @Column('text')
  changeReason: string;

  @Column()
  operatorId: string;

  @Column()
  operatorName: string;

  @CreateDateColumn()
  createdAt: Date;
}
