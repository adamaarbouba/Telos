"""create utilisateurs table

Revision ID: 8554f5a06870
Revises: 8112bf078ad6
Create Date: 2026-12-22 13:26:28.971706

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '8554f5a06870'
down_revision: Union[str, Sequence[str], None] = '8112bf078ad6'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table('utilisateurs',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('email', sa.String(length=255), nullable=False),
    sa.Column('mot_de_passe_hash', sa.String(length=255), nullable=False),
    sa.Column('role', sa.Enum('GESTIONNAIRE', 'LIVREUR', 'CLIENT', name='role_utilisateur'), nullable=False),
    sa.Column('date_creation', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('id_livreur', sa.Integer(), nullable=True),
    sa.Column('id_client_expediteur', sa.Integer(), nullable=True),
    sa.ForeignKeyConstraint(['id_client_expediteur'], ['client_expediteur.id'], ondelete='RESTRICT'),
    sa.ForeignKeyConstraint(['id_livreur'], ['livreur.id'], ondelete='RESTRICT'),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('email'),
    sa.UniqueConstraint('id_client_expediteur'),
    sa.UniqueConstraint('id_livreur')
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_table('utilisateurs')
    # drop the enum type too, otherwise a later upgrade fails
    op.execute("DROP TYPE role_utilisateur")
